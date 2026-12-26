#!/usr/bin/env python3
"""
validate_architecture.py — Deterministic architectural governance validator
for Google Antigravity's `system-design-architect` skill.

Zero external dependencies (Python 3.9+ stdlib only).
Exit codes:
  0 = All checks passed
  1 = One or more architectural or compliance violations detected
  2 = Invalid CLI usage or unreadable input
"""

import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

ALLOWED_ANTIGRAVITY_SKILL_KEYS = {"name", "description", "disable-slash-command"}
MAX_NAME_LEN = 64
MAX_DESC_LEN = 1024
MAX_SKILL_BODY_BYTES = 24000
MAX_SKILL_BODY_LINES = 500
MAX_PER_READ_LINES = 800
MAX_PER_READ_BYTES = 46080  # 45 KiB

REQUIRED_WP_SECTIONS = [
    "responsibility",
    "scope",
    "owned files",
    "dependencies",
    "interfaces",
    "inputs and outputs",
    "acceptance criteria",
    "testing requirements",
    "integration requirements",
]

REQUIRED_ADR_SECTIONS = [
    ("problem", ["problem solved", "context and problem statement", "problem statement"]),
    ("rationale", ["rationale", "why this approach", "decision outcome"]),
    ("alternatives", ["alternatives", "considered options"]),
    ("rejection", ["rejection", "why alternatives were rejected", "pros and cons"]),
    ("tradeoffs", ["trade-offs", "tradeoffs", "consequences"]),
    ("failure_modes", ["what could go wrong", "failure modes", "risks"]),
    ("validation", ["validation", "confirmation", "how the decision can be validated"]),
]

FLOWCHART_KEYWORDS = {
    "subgraph", "end", "graph", "flowchart", "style", "classdef",
    "class", "click", "linkstyle", "direction", "accTitle", "accDescr",
}


def parse_frontmatter(text: str) -> Tuple[Dict[str, str], str]:
    """Minimal YAML frontmatter parser (flat scalar keys, stdlib-only)."""
    if not text.startswith("---"):
        return {}, text
    lines = text.splitlines(keepends=True)
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return {}, text
    fm_lines = lines[1:end_idx]
    body = "".join(lines[end_idx + 1 :])
    data: Dict[str, str] = {}
    current_key = None
    for raw in fm_lines:
        stripped = raw.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if ":" in raw and not raw.startswith((" ", "\t", "-")):
            k, v = raw.split(":", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if v in (">", "|", ">-", "|-"):
                data[k] = ""
                current_key = k
            else:
                data[k] = v
                current_key = k
        elif current_key is not None:
            sep = " " if data[current_key] else ""
            data[current_key] += sep + stripped
    return data, body


def normalize_path(p: str) -> str:
    p = p.strip().strip("`").strip('"').strip("'")
    p = p.replace("\\", "/")
    while p.startswith("./"):
        p = p[2:]
    return p.rstrip("/") if p != "/" else p


def paths_overlap(p1: str, p2: str) -> bool:
    """Return True if two file/directory paths or prefixes overlap."""
    a = normalize_path(p1).rstrip("*")
    b = normalize_path(p2).rstrip("*")
    if not a or not b:
        return False
    if a == b:
        return True
    if a.startswith(b + "/") or b.startswith(a + "/"):
        return True
    return False


def cmd_skill_bundle(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    skill_dir = Path(args.path)
    errors: List[str] = []
    warnings: List[str] = []
    metrics: Dict[str, Any] = {}

    if not skill_dir.is_dir():
        return 2, {"status": "error", "message": f"Directory not found: {skill_dir}"}

    skill_md = skill_dir / "SKILL.md"
    if not skill_md.is_file():
        return 1, {"status": "fail", "errors": ["Missing required SKILL.md"]}

    raw = skill_md.read_text(encoding="utf-8")
    fm, body = parse_frontmatter(raw)
    body_bytes = len(body.encode("utf-8"))
    body_lines = len(body.splitlines())
    metrics["skill_md_body_bytes"] = body_bytes
    metrics["skill_md_body_lines"] = body_lines

    if not fm:
        errors.append("SKILL.md missing valid YAML frontmatter block.")
    else:
        unknown_keys = set(fm.keys()) - ALLOWED_ANTIGRAVITY_SKILL_KEYS
        if unknown_keys:
            errors.append(
                f"Unsupported Antigravity SKILL.md frontmatter key(s): {sorted(unknown_keys)}. "
                f"Documented keys: {sorted(ALLOWED_ANTIGRAVITY_SKILL_KEYS)}."
            )
        name = fm.get("name", "")
        if name:
            if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
                errors.append(f"Invalid skill name '{name}': use lowercase alphanumeric and single hyphens.")
            if len(name) > MAX_NAME_LEN:
                errors.append(f"Skill name length {len(name)} exceeds {MAX_NAME_LEN} chars.")
            if name != skill_dir.name:
                warnings.append(f"Frontmatter name '{name}' differs from folder name '{skill_dir.name}'.")
        desc = fm.get("description", "")
        metrics["description_chars"] = len(desc)
        if not desc:
            errors.append("Missing required 'description' frontmatter field.")
        else:
            if len(desc) > MAX_DESC_LEN:
                errors.append(f"Description length {len(desc)} exceeds {MAX_DESC_LEN} chars.")
            if not re.search(r"(don't|do not|not for|instead|avoid)", desc, re.IGNORECASE):
                warnings.append("Description lacks explicit negative trigger guidance (e.g., 'Do not use for...').")

    if body_bytes > MAX_SKILL_BODY_BYTES:
        errors.append(
            f"SKILL.md body is {body_bytes} bytes, exceeding Antigravity's {MAX_SKILL_BODY_BYTES}-byte preloaded limit."
        )
    if body_lines > MAX_SKILL_BODY_LINES:
        warnings.append(
            f"SKILL.md body has {body_lines} lines (recommended <= {MAX_SKILL_BODY_LINES} lines)."
        )

    file_stats = []
    for fpath in sorted(skill_dir.rglob("*")):
        if fpath.is_file() and fpath.suffix in {".md", ".py", ".sh", ".json", ".yaml", ".yml"}:
            rel = fpath.relative_to(skill_dir).as_posix()
            content = fpath.read_text(encoding="utf-8", errors="replace")
            nbytes = len(content.encode("utf-8"))
            nlines = len(content.splitlines())
            file_stats.append({"file": rel, "lines": nlines, "bytes": nbytes})
            if nlines > MAX_PER_READ_LINES:
                errors.append(
                    f"{rel}: {nlines} lines exceeds Antigravity per-read ceiling ({MAX_PER_READ_LINES} lines)."
                )
            if nbytes > MAX_PER_READ_BYTES:
                errors.append(
                    f"{rel}: {nbytes} bytes exceeds Antigravity per-read ceiling ({MAX_PER_READ_BYTES} bytes / 45 KiB)."
                )
    metrics["files_checked"] = len(file_stats)

    refs = set(re.findall(r"(?:references|templates|examples|scripts|resources)/[A-Za-z0-9._/-]+", body))
    missing_refs = []
    deep_refs = []
    for r in sorted(refs):
        r_clean = r.rstrip(".,;:)`\"'")
        if len(Path(r_clean).parts) > 2:
            deep_refs.append(r_clean)
        if not (skill_dir / r_clean).exists():
            missing_refs.append(r_clean)
    if missing_refs:
        errors.append(f"SKILL.md references missing relative path(s): {missing_refs}")
    if deep_refs:
        warnings.append(f"Deeply nested references (>1 level from SKILL.md): {deep_refs}")

    status = "pass" if not errors else "fail"
    return (0 if not errors else 1), {
        "check": "skill-bundle",
        "status": status,
        "metrics": metrics,
        "errors": errors,
        "warnings": warnings,
    }


def load_work_packages(path: Path) -> Tuple[List[Dict[str, Any]], List[str]]:
    """Load work packages from a JSON manifest or a directory of Markdown files."""
    if path.is_file() and path.suffix == ".json":
        data = json.loads(path.read_text(encoding="utf-8"))
        return data.get("work_packages", []), data.get("frozen_shared", [])

    wps: List[Dict[str, Any]] = []
    frozen: List[str] = []
    files = [path] if path.is_file() else sorted(path.glob("*.md"))
    for f in files:
        txt = f.read_text(encoding="utf-8")
        fm, body = parse_frontmatter(txt)
        wp_id = fm.get("id") or f.stem
        sections: Dict[str, str] = {}
        current = None
        for line in body.splitlines():
            m = re.match(r"^#{1,4}\s+(?:\d+\.\s*)?(.+)$", line.strip())
            if m:
                current = m.group(1).strip().lower()
                sections[current] = ""
            elif current is not None:
                sections[current] += line + "\n"

        def extract_paths(section_keys: List[str]) -> List[str]:
            out = []
            for sk, sval in sections.items():
                if any(k in sk for k in section_keys):
                    for ln in sval.splitlines():
                        m_item = re.match(r"^\s*[-*]\s+`?([^`\s(,]+)`?", ln)
                        if m_item:
                            cand = m_item.group(1).strip()
                            if cand.lower() not in {"none", "n/a", "-"}:
                                out.append(cand)
            return out

        def extract_deps() -> List[str]:
            out = []
            for sk, sval in sections.items():
                if "dependenc" in sk:
                    for found in re.findall(r"\bWP-\d+\b", sval):
                        if found != wp_id and found not in out:
                            out.append(found)
            return out

        owned = extract_paths(["owned files", "committed write", "files and directories owned"])
        frozen.extend(extract_paths(["frozen shared", "read-only shared"]))
        wps.append(
            {
                "id": wp_id,
                "file": f.name,
                "owned_files": owned,
                "dependencies": extract_deps(),
                "sections_present": list(sections.keys()),
            }
        )
    return wps, sorted(set(frozen))


def cmd_work_packages(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    path = Path(args.path)
    if not path.exists():
        return 2, {"status": "error", "message": f"Path not found: {path}"}

    wps, frozen_shared = load_work_packages(path)
    if not wps:
        return 2, {"status": "error", "message": "No work packages found."}

    errors: List[str] = []
    warnings: List[str] = []
    wp_ids = {wp["id"] for wp in wps}

    for wp in wps:
        if "sections_present" in wp:
            present = " | ".join(wp["sections_present"])
            missing = [req for req in REQUIRED_WP_SECTIONS if req not in present]
            if missing:
                errors.append(f"{wp['id']}: missing required 9-part section(s): {missing}")

    for i in range(len(wps)):
        wp_a = wps[i]
        for p in wp_a.get("owned_files", []):
            for fz in frozen_shared:
                if paths_overlap(p, fz):
                    errors.append(
                        f"Frozen-hub violation: {wp_a['id']} claims write ownership of '{p}', "
                        f"which overlaps frozen shared surface '{fz}'."
                    )
        for j in range(i + 1, len(wps)):
            wp_b = wps[j]
            for pa in wp_a.get("owned_files", []):
                for pb in wp_b.get("owned_files", []):
                    if paths_overlap(pa, pb):
                        errors.append(
                            f"Authority conflict: {wp_a['id']} ('{pa}') overlaps {wp_b['id']} ('{pb}')."
                        )

    adj: Dict[str, List[str]] = defaultdict(list)
    indeg: Dict[str, int] = {wp["id"]: 0 for wp in wps}
    for wp in wps:
        for dep in wp.get("dependencies", []):
            if dep not in wp_ids:
                errors.append(f"{wp['id']}: references unknown dependency '{dep}'.")
            else:
                adj[dep].append(wp["id"])
                indeg[wp["id"]] += 1

    waves: List[List[str]] = []
    ready = sorted([node for node, d in indeg.items() if d == 0])
    visited = 0
    while ready:
        waves.append(ready)
        visited += len(ready)
        next_ready = []
        for u in ready:
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    next_ready.append(v)
        ready = sorted(next_ready)

    if visited != len(wps):
        cyclic = sorted([n for n, d in indeg.items() if d > 0])
        errors.append(f"Cyclic dependency detected among work packages: {cyclic}")

    max_parallel = max((len(w) for w in waves), default=0)
    if max_parallel > 4:
        warnings.append(
            f"Peak parallel wave has {max_parallel} concurrent work packages (>4 risks human review bottleneck)."
        )

    status = "pass" if not errors else "fail"
    return (0 if not errors else 1), {
        "check": "work-packages",
        "status": status,
        "work_package_count": len(wps),
        "merge_waves": [{f"wave_{idx}": w} for idx, w in enumerate(waves)],
        "peak_parallelism": max_parallel,
        "errors": errors,
        "warnings": warnings,
    }


def cmd_adrs(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    path = Path(args.path)
    if not path.exists():
        return 2, {"status": "error", "message": f"Path not found: {path}"}

    files = [path] if path.is_file() else sorted(path.glob("*.md"))
    if not files:
        return 2, {"status": "error", "message": "No ADR Markdown files found."}

    errors: List[str] = []
    warnings: List[str] = []
    checked = []
    for f in files:
        raw = f.read_text(encoding="utf-8")
        low = raw.lower()
        missing = []
        for canonical, aliases in REQUIRED_ADR_SECTIONS:
            if not any(alias in low for alias in aliases):
                missing.append(canonical)
        if missing:
            errors.append(f"{f.name}: missing mandatory 7-point ADR section(s): {missing}")
        if not re.search(r"type\s*[12]|one-way|two-way|reversib", low):
            warnings.append(f"{f.name}: missing Reversibility classification (Type 1 One-Way / Type 2 Two-Way Door).")
        if not re.search(r"status\s*:\s*(proposed|accepted|deprecated|superseded|rejected)", low):
            warnings.append(f"{f.name}: missing explicit ADR status metadata.")
        checked.append(f.name)

    status = "pass" if not errors else "fail"
    return (0 if not errors else 1), {
        "check": "adrs",
        "status": status,
        "adrs_checked": checked,
        "errors": errors,
        "warnings": warnings,
    }


def cmd_parity(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    path = Path(args.path)
    if not path.is_file():
        return 2, {"status": "error", "message": f"Architecture document not found: {path}"}

    raw = path.read_text(encoding="utf-8")
    mermaid_blocks = re.findall(r"```mermaid\s*\n(.*?)```", raw, re.DOTALL)
    if not mermaid_blocks:
        return 1, {"check": "parity", "status": "fail", "errors": ["No Mermaid diagrams found in document."]}

    diagram_ids: Set[str] = set()
    structural_blocks = 0
    for block in mermaid_blocks:
        first_line = next((ln.strip() for ln in block.splitlines() if ln.strip() and not ln.strip().startswith("%%")), "")
        if re.match(r"^C4(Container|Component|Context|Deployment)", first_line):
            structural_blocks += 1
            for m in re.finditer(
                r"\b(?:Container|ContainerDb|ContainerQueue|Component|ComponentDb|ComponentQueue)\s*\(\s*([A-Za-z0-9_-]+)",
                block,
            ):
                diagram_ids.add(m.group(1).lower())
        elif re.match(r"^(?:flowchart|graph)\b", first_line):
            structural_blocks += 1
            for m in re.finditer(
                r"(?:^|-->|-.->|==>|\|\s*)\s*([A-Za-z][A-Za-z0-9_-]*)\s*(?:\[\(|\[\[|\[|\(\(|\(|\{)",
                block,
                re.MULTILINE,
            ):
                nid = m.group(1).lower()
                if nid not in FLOWCHART_KEYWORDS:
                    diagram_ids.add(nid)
        # Behavioral diagrams (sequenceDiagram, erDiagram, stateDiagram) are excluded from structural inventory parity

    spec_ids: Set[str] = set()
    in_table = False
    for line in raw.splitlines():
        if re.match(r"^\|\s*(?:component\s*|container\s*)?id\s*\|", line.strip(), re.IGNORECASE):
            in_table = True
            continue
        if in_table:
            if not line.strip().startswith("|"):
                in_table = False
                continue
            if re.match(r"^\|\s*[-:]+", line.strip()):
                continue
            cols = [c.strip().strip("`") for c in line.strip().strip("|").split("|")]
            if cols and cols[0]:
                spec_ids.add(cols[0].lower())

    errors: List[str] = []
    if structural_blocks == 0:
        errors.append("No structural Mermaid diagram (C4Container, C4Component, flowchart, graph) found.")
    if not spec_ids:
        errors.append("No Component Inventory table with an 'ID' / 'Component ID' column found for parity verification.")
    else:
        phantom_in_diagram = sorted(diagram_ids - spec_ids)
        missing_from_diagram = sorted(spec_ids - diagram_ids)
        if phantom_in_diagram:
            errors.append(
                f"Phantom diagram component(s) not documented in Component Inventory table: {phantom_in_diagram}"
            )
        if missing_from_diagram:
            errors.append(
                f"Spec component(s) missing from Mermaid diagrams: {missing_from_diagram}"
            )

    status = "pass" if not errors else "fail"
    return (0 if not errors else 1), {
        "check": "parity",
        "status": status,
        "structural_diagrams_checked": structural_blocks,
        "diagram_ids": sorted(diagram_ids),
        "spec_ids": sorted(spec_ids),
        "errors": errors,
    }


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="validate_architecture.py",
        description=(
            "Deterministic validator for Antigravity system-design-architect artifacts. "
            "Exit codes: 0=pass, 1=validation failure, 2=CLI/input error."
        ),
    )
    p.add_argument("--format", choices=["json", "text"], default="json", help="Output format (default: json)")
    sub = p.add_subparsers(dest="command", required=True)

    s1 = sub.add_parser("skill-bundle", help="Verify Antigravity SKILL.md & bundle size/reference limits")
    s1.add_argument("path", help="Path to skill directory")
    s1.set_defaults(func=cmd_skill_bundle)

    s2 = sub.add_parser("work-packages", help="Check 9-part completeness, disjoint file ownership, and acyclic DAG")
    s2.add_argument("path", help="Directory of work-package .md files or JSON manifest")
    s2.set_defaults(func=cmd_work_packages)

    s3 = sub.add_parser("adrs", help="Verify 7-point mandatory ADR justification and reversibility classification")
    s3.add_argument("path", help="ADR file or directory of ADR .md files")
    s3.set_defaults(func=cmd_adrs)

    s4 = sub.add_parser("parity", help="Cross-check Mermaid diagram component IDs against written Component Inventory")
    s4.add_argument("path", help="Path to architecture Markdown document")
    s4.set_defaults(func=cmd_parity)

    return p


def main(argv=None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    code, report = args.func(args)
    if args.format == "json":
        print(json.dumps(report, indent=2))
    else:
        print(f"[{report.get('status', 'unknown').upper()}] {report.get('check', '')}")
        for e in report.get("errors", []):
            print(f"  ERROR: {e}")
        for w in report.get("warnings", []):
            print(f"  WARN:  {w}")
    return code


if __name__ == "__main__":
    sys.exit(main())
