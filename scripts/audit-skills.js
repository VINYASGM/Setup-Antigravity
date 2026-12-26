#!/usr/bin/env node
/**
 * audit-skills.js
 * Layer A Static Skill Ecosystem Audit & Regression Gate.
 *
 * Validates:
 * 1. YAML frontmatter (name matches folder, description present & non-empty)
 * 2. Description length budget (<= 280 chars)
 * 3. Broken references & ambiguous bare cross-skill refs
 * 4. Duplicate skill names
 * 5. Invalid routing tokens in .agents/references/orchestration-routing.md
 * 6. Missing negative boundaries (in description or body; tracked + ratchet)
 * 7. Unconditional prerequisite declarations (e.g. mandatory codebase-analysis)
 * 8. Stale paths & leftover placeholders (development/*, Desktop/start, etc.)
 *
 * Also computes static context overhead metrics (bytes / est. tokens).
 *
 * Usage:
 *   node ./scripts/audit-skills.js           # human-readable summary, exit 1 on errors
 *   node ./scripts/audit-skills.js --json    # machine-readable JSON output
 *   node ./scripts/audit-skills.js --strict  # also fail on warnings (missing negative boundaries)
 */

const fs = require('fs');
const path = require('path');

const MAX_DESC_CHARS = 280;
const estTokens = (n) => Math.ceil(n / 4);

const REF_REGEX = /(?:\.agents\/references\/[a-zA-Z0-9_.-]+\.md|(?:\.\.\/)+references\/[a-zA-Z0-9_.-]+\.md|[a-z0-9-]+\/references\/[a-zA-Z0-9_.-]+\.md|\.\/references\/[a-zA-Z0-9_.-]+\.md|\breferences\/[a-zA-Z0-9_.-]+\.md)/g;

const STALE_PATTERNS = [
  { label: 'development/*', re: /development\/\*/ },
  { label: 'Desktop/start', re: /Desktop[\/\\]start/i },
  { label: 'Desktop/AI Hackathon', re: /Desktop[\/\\]AI Hackathon/i },
  { label: 'deprecated-skill-placeholder', re: /`root-cause-analysis`|`frontend-development`|`api-design-and-backend`/ },
  { label: 'foreign-placeholder', re: /CONNECTORS\.md|\$ARGUMENTS|@\$1|CLAUDE\.md|GLOBAL-RULES\.md|EXTERNAL-DEPENDENCIES\.yaml/ }
];

const CONDITIONAL_RE = /\b(only when|if\s+[^.]*\bunknown\b|when\s+[^.]*\bunknown\b|when\s+layout\s+is\s+unknown|when\s+needed|optional)\b/i;
const DESC_NEG_RE = /\bnot for\b|\bnot\b.*?\(|skip\b|use\s+[a-z0-9-]+\s+for/i;
const BODY_NEG_RE = /Do NOT Use When|Non-Use Conditions|When NOT to use/i;

function extractFrontmatter(txt) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : null;
}

function extractDescription(fm) {
  if (!fm) return '';
  const dm = fm.match(/^description:\s*(?:>-\s*\r?\n\s+)?([\s\S]*?)(?=\r?\n[a-z-]+:|$)/m);
  return dm ? dm[1].replace(/\r?\n\s*/g, ' ').replace(/^["']|["']$/g, '').trim() : '';
}

function resolveRef(rootDir, skillsDir, skillDir, rawPath) {
  if (rawPath.startsWith('.agents/')) {
    const abs = path.join(rootDir, rawPath);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      return { kind: 'ok', path: rawPath, bytes: fs.statSync(abs).size };
    }
    return { kind: 'broken', raw: rawPath };
  }
  const rel = path.resolve(skillDir, rawPath);
  if (fs.existsSync(rel) && fs.statSync(rel).isFile()) {
    return { kind: 'ok', path: path.relative(rootDir, rel).replace(/\\/g, '/'), bytes: fs.statSync(rel).size };
  }
  const cross = path.join(skillsDir, rawPath);
  if (fs.existsSync(cross) && fs.statSync(cross).isFile()) {
    return { kind: 'ok', path: path.relative(rootDir, cross).replace(/\\/g, '/'), bytes: fs.statSync(cross).size };
  }
  const inCodebase = path.join(skillsDir, 'codebase-analysis', rawPath);
  if (fs.existsSync(inCodebase) && fs.statSync(inCodebase).isFile()) {
    return { kind: 'ambiguous', raw: rawPath, actual: path.relative(rootDir, inCodebase).replace(/\\/g, '/') };
  }
  return { kind: 'broken', raw: rawPath };
}

function validateRoutingMatrix(rootDir, skillNamesSet, agentsSet) {
  const routingPath = path.join(rootDir, '.agents', 'references', 'orchestration-routing.md');
  if (!fs.existsSync(routingPath)) {
    return { checked: false, invalidTokens: [] };
  }
  const txt = fs.readFileSync(routingPath, 'utf8');
  const invalidTokens = [];
  // Inspect backticked tokens inside table rows (Section 3) and Worked Routing Examples (Section 5)
  const sections = txt.match(/## 3\. Task-Type Routing Matrix[\s\S]*?(?=## 4\.)/) || [''];
  const examples = txt.match(/## 5\. Worked Routing Examples[\s\S]*$/) || [''];
  const combined = sections[0] + '\n' + examples[0];

  const allowedNonSkills = new Set([
    'design-decisions-protocol',
    'validate_architecture.py',
    'npm test',
    'git status --short',
    'git diff',
    'git log',
    'git show',
    'git blame',
    'git rev-parse',
    'git ls-files',
    'git grep',
    'prd.json',
    'contracts/v1',
    'unit/*',
    'main',
    'master',
    'references/architecture-and-flow-discovery.md',
    'legacy-and-build-assessment.md',
    'DESIGN.md'
  ]);

  const matches = combined.matchAll(/`([a-z0-9][a-z0-9_.*\/-]+)`/g);
  for (const m of matches) {
    const tok = m[1];
    if (allowedNonSkills.has(tok) || tok.endsWith('.md') || tok.endsWith('.py') || tok.endsWith('.json') || tok.endsWith('.js')) continue;
    if (tok.includes('/')) continue; // branch/path tokens like contracts/v1
    if (!skillNamesSet.has(tok) && !agentsSet.has(tok)) {
      invalidTokens.push(tok);
    }
  }
  return { checked: true, invalidTokens: [...new Set(invalidTokens)] };
}

function runStaticAudit(rootDir = process.cwd()) {
  const skillsDir = path.join(rootDir, '.agents', 'skills');
  const agentsDir = path.join(rootDir, '.agents', 'agents');
  const refsDir = path.join(rootDir, '.agents', 'references');

  const errors = [];
  const warnings = [];
  const skillNamesSeen = new Map();
  const skills = [];

  const dirs = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
    : [];
  const skillNamesSet = new Set(dirs);
  const agentsSet = new Set(
    fs.existsSync(agentsDir)
      ? fs.readdirSync(agentsDir).filter(f => f.endsWith('.md')).map(f => f.replace(/\.md$/, ''))
      : []
  );

  let totalDescChars = 0;
  let totalBodyBytes = 0;
  const missingDescNeg = [];
  const missingBodyNeg = [];

  for (const dir of dirs) {
    const skillDir = path.join(skillsDir, dir);
    const skillPath = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillPath)) {
      errors.push({ check: 'frontmatter', skill: dir, message: 'Missing SKILL.md' });
      continue;
    }

    const txt = fs.readFileSync(skillPath, 'utf8');
    const bytes = Buffer.byteLength(txt, 'utf8');
    const fm = extractFrontmatter(txt);
    if (!fm) {
      errors.push({ check: 'frontmatter', skill: dir, message: 'Missing YAML frontmatter block' });
      continue;
    }

    // 1. Name & duplicate check
    const nameMatch = fm.match(/^name:\s*(.+)$/m);
    const fmName = nameMatch ? nameMatch[1].trim() : '';
    if (!fmName || fmName !== dir) {
      errors.push({ check: 'frontmatter', skill: dir, message: `Frontmatter name "${fmName || 'missing'}" != folder "${dir}"` });
    }
    if (skillNamesSeen.has(fmName)) {
      errors.push({ check: 'duplicate-name', skill: dir, message: `Duplicate skill name "${fmName}" (also in ${skillNamesSeen.get(fmName)})` });
    } else if (fmName) {
      skillNamesSeen.set(fmName, dir);
    }

    // 2. Description length check
    const desc = extractDescription(fm);
    if (desc.length < 20) {
      errors.push({ check: 'description-length', skill: dir, message: `Description too short (${desc.length} chars)` });
    } else if (desc.length > MAX_DESC_CHARS) {
      errors.push({ check: 'description-length', skill: dir, message: `Description exceeds ${MAX_DESC_CHARS} chars (${desc.length} chars)` });
    }

    // 3. Broken & ambiguous references
    const rawRefs = [...new Set(txt.match(REF_REGEX) || [])];
    const filteredRefs = rawRefs.filter(r => !rawRefs.some(other => other !== r && other.endsWith(r)));
    for (const r of filteredRefs) {
      const res = resolveRef(rootDir, skillsDir, skillDir, r);
      if (res.kind === 'broken') {
        errors.push({ check: 'broken-ref', skill: dir, message: `Broken reference: ${r}` });
      } else if (res.kind === 'ambiguous') {
        errors.push({ check: 'ambiguous-ref', skill: dir, message: `Ambiguous cross-skill ref "${r}" (use "../codebase-analysis/${r}")` });
      }
    }

    // 6. Negative boundaries (warning for visibility; caller can ratchet or --strict)
    const hasDescNeg = DESC_NEG_RE.test(desc);
    const hasBodyNeg = BODY_NEG_RE.test(txt);
    if (!hasDescNeg) missingDescNeg.push(dir);
    if (!hasBodyNeg) missingBodyNeg.push(dir);

    // 7. Unconditional prerequisite declarations
    const prereqLines = txt.split(/\r?\n/).filter(line => /\*\*Prerequisites:\*\*/i.test(line));
    for (const pl of prereqLines) {
      if (pl.includes('codebase-analysis') && !CONDITIONAL_RE.test(pl)) {
        errors.push({ check: 'unconditional-prereq', skill: dir, message: `Unconditional codebase-analysis prerequisite: ${pl.trim()}` });
      }
    }

    // 8. Stale paths & placeholders
    for (const sp of STALE_PATTERNS) {
      if (sp.re.test(txt)) {
        errors.push({ check: 'stale-path', skill: dir, message: `Matches stale/forbidden pattern "${sp.label}"` });
      }
    }

    totalDescChars += desc.length;
    totalBodyBytes += bytes;
    skills.push({ name: dir, descChars: desc.length, bodyBytes: bytes, hasDescNeg, hasBodyNeg });
  }

  // 5. Invalid routing tokens
  const routing = validateRoutingMatrix(rootDir, skillNamesSet, agentsSet);
  for (const tok of routing.invalidTokens) {
    errors.push({ check: 'routing-token', skill: 'orchestration-routing.md', message: `Invalid routing token: \`${tok}\`` });
  }

  // Warnings for missing negative boundaries (only warn if BOTH desc and body lack boundary, plus track desc-only count)
  for (const s of skills) {
    if (!s.hasDescNeg) {
      warnings.push({ check: 'missing-desc-negative-boundary', skill: s.name, message: 'Description lacks explicit negative boundary ("not for" / "use X for")' });
    }
  }

  // Static overhead metrics
  const alwaysOnFiles = ['GEMINI.md', 'AGENTS.md'].filter(f => fs.existsSync(path.join(rootDir, f)));
  const alwaysOnBytes = alwaysOnFiles.reduce((s, f) => s + fs.statSync(path.join(rootDir, f)).size, 0);
  const sharedRefBytes = fs.existsSync(refsDir)
    ? fs.readdirSync(refsDir).filter(f => f.endsWith('.md')).reduce((s, f) => s + fs.statSync(path.join(refsDir, f)).size, 0)
    : 0;

  return {
    skillCount: dirs.length,
    errors,
    warnings,
    missingDescNeg,
    missingBodyNeg,
    routingChecked: routing.checked,
    metrics: {
      totalDescChars,
      avgDescChars: dirs.length ? Number((totalDescChars / dirs.length).toFixed(1)) : 0,
      estDescTokens: estTokens(totalDescChars),
      totalBodyBytes,
      estAllBodiesTokens: estTokens(totalBodyBytes),
      alwaysOnBytes,
      estAlwaysOnTokens: estTokens(alwaysOnBytes),
      sharedRefBytes,
      estSharedRefTokens: estTokens(sharedRefBytes),
      descOnlySavingsPct: totalBodyBytes ? Number((((totalBodyBytes - totalDescChars) / totalBodyBytes) * 100).toFixed(1)) : 0
    }
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  const rootDir = path.resolve(__dirname, '..');
  const report = runStaticAudit(rootDir);

  if (args.has('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Layer A Static Skill Audit: ${report.skillCount} skills`);
    console.log(`  Descriptions: ${report.metrics.totalDescChars} chars (avg ${report.metrics.avgDescChars}, ~${report.metrics.estDescTokens} est tok)`);
    console.log(`  Full bodies:  ${report.metrics.totalBodyBytes} B (~${report.metrics.estAllBodiesTokens} est tok, ${report.metrics.descOnlySavingsPct}% saved via metadata-only)`);
    console.log(`  Always-on:    ${report.metrics.alwaysOnBytes} B (~${report.metrics.estAlwaysOnTokens} est tok)`);
    console.log(`  Shared refs:  ${report.metrics.sharedRefBytes} B (~${report.metrics.estSharedRefTokens} est tok)`);
    console.log(`  Errors:       ${report.errors.length}`);
    for (const e of report.errors) console.error(`  [ERROR] [${e.check}] ${e.skill}: ${e.message}`);
    console.log(`  Warnings:     ${report.warnings.length} (missing desc negative boundaries: ${report.missingDescNeg.length}; missing body Non-Use: ${report.missingBodyNeg.length})`);
    if (args.has('--strict')) {
      for (const w of report.warnings) console.warn(`  [WARN]  [${w.check}] ${w.skill}: ${w.message}`);
    }
  }

  if (report.errors.length > 0 || (args.has('--strict') && report.warnings.length > 0)) {
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { runStaticAudit, MAX_DESC_CHARS };
