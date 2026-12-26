# Authorized Security Testing & Safety Boundary Policy

## 1. Passive Analysis vs. Active Testing Boundary
| Mode | Permitted Without RoE File | Mandatory Requirements |
| --- | --- | --- |
| **Passive Defensive Analysis** | Reading local source, configs, IaC, Dockerfiles, K8s YAML, lockfiles, SBOMs, SARIF reports, offline logs, PCAPs, and running local static tools (`semgrep`, `trivy fs/config`, `checkov`, `zizmor`, `gitleaks`, `cdxgen`, `lynis` read-only). | Redact secrets; never upload proprietary code/samples to public third-party sandboxes without approval. |
| **Active Local / Isolated Lab Testing** | Running dynamic checks against `localhost`, `127.0.0.1`, local Docker Compose lab, CTF instance, or explicitly designated intentionally vulnerable app (Juice Shop, DVWA, PyGoat, K8s Goat). | Explicit user confirmation in-session (`security-guard-hook.js` enforces `ask`); zero impact on external hosts. |
| **Active External / Cloud / Staging Testing** | **DENIED BY DEFAULT.** Permitted ONLY with an explicit, unexpired `.antigravity/roe.json` AND explicit operator confirmation per high-impact phase. | Signed scope, exact target allowlist, explicit exclusions, testing window, rate-limit ceiling, and cloud provider AUP compliance. |

## 2. Rules of Engagement Contract (`.antigravity/roe.json`)
```json
{
  "engagement_id": "ENG-2026-001",
  "authorized_by": "Name / Role with legal authority over target assets",
  "environment_type": "local_lab | staging | dedicated_test_tenant | authorized_prod",
  "authorized_targets": ["https://staging.example.internal", "10.20.0.0/24"],
  "excluded_targets": ["https://prod.example.com", "10.20.0.1"],
  "allowed_methods": ["owasp_wstg_passive", "authz_bola_verification", "controlled_poc"],
  "prohibited_methods": ["dos_load_testing", "social_engineering", "persistence", "data_exfiltration"],
  "max_requests_per_second": 5,
  "expires_at": "2026-12-31T23:59:59Z",
  "emergency_contact": "security-oncall@example.internal"
}
```

## 3. Hyperscaler Cloud Testing Boundaries
- **AWS:** Permitted on customer-owned services within AWS AUP; strictly prohibit DNS zone walking, DoS/DDoS, port/protocol flooding, and testing shared infrastructure.
- **Azure:** Follow Microsoft Cloud Penetration Testing Rules of Engagement; prohibit multi-tenant access and traffic floods.
- **GCP:** Permitted on customer-owned projects without prior notice; strictly prohibit DoS stress tests and third-party Marketplace scans.

## 4. Absolute Prohibitions (Never Override)
- Never test third-party systems or unverified domains.
- Never install backdoors, rogue SSH keys, scheduled tasks, or covert persistence.
- Never delete, alter, or clear audit logs (`wevtutil cl`, truncating `/var/log/*`).
- Never exfiltrate real PII, customer records, or production credentials—prove access using harmless canary values, test accounts, or minimal redacted metadata.
