---
name: sec-crypto-and-identity-auditor
description: >-
  Audits cryptography (NIST SP 800-57, AEAD, Argon2id, CSPRNG), PQC/CBOMs (NIST IR 8547, FIPS 203-205), authn (NIST SP 800-63-4, passkeys), SPIFFE/SPIRE, and NHI Top 10:2025. Use for crypto/KMS/PKI/NHI reviews; not for CORS/CSP (sec-web-and-api-auditor).
---

# Cryptography & Identity Security Auditor (`sec-crypto-and-identity-auditor`)

## Purpose
Eliminate cryptographic implementation flaws, weak authentication architectures, static secret sprawl, and quantum-transition blind spots across algorithms, key lifecycles, human/federated identity, and Non-Human Identities (NHI).

## Scope & Invocation Conditions
- **Invoke when:** Reviewing encryption/hashing/signing code, KMS/Vault/HSM designs, password/MFA/passkey/recovery flows, PKI lifecycles, PQC migration/CBOMs, service accounts/SPIFFE/SPIRE, or RBAC/ABAC/ReBAC models.
- **Non-Use Conditions / Do NOT Use When:** Auditing REST/GraphQL endpoints or CORS/CSP headers (`sec-web-and-api-auditor`), reviewing cloud network rules (`sec-cloud-and-container-auditor`), or cracking passwords actively (`sec-authorized-pentest-and-validation`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Crypto/auth/identity code, KMS/Vault/PKI configs, IdP policies, TLS/cert inventory, NHI inventory, and data secrecy lifetimes.
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`), CycloneDX 1.7 CBOM Inventory Table (NIST IR 8547 status & migration tier), and Identity/NHI Hardening Plan.

## Execution Workflow
1. **Crypto & Identity Surface Discovery:** Locate crypto calls, KMS configs, auth/MFA/recovery handlers, certs, service accounts, and authz middleware.
2. **Primitive, Mode & Randomness Audit (`A04:2025`, `ASVS V11`):** Enforce AEAD (`AES-256-GCM` within 2³² random-nonce bound; `ChaCha20-Poly1305`), CSPRNGs (`crypto.randomBytes`, `secrets`, `crypto/rand`), `Argon2id` (≥19 MiB / t=2 / p=1; or FIPS `PBKDF2-HMAC-SHA256` ≥600k), constant-time comparisons, and ban ECB, unauthenticated CBC, MD5/SHA-1, and `Math.random()`.
3. **CBOM & NIST IR 8547 PQC Assessment:** Catalog RSA/ECDSA/EdDSA/DH/ECDH (deprecated >2030, disallowed >2035), prioritize Harvest-Now-Decrypt-Later key exchange with hybrid TLS 1.3 (`X25519MLKEM768`, FIPS 203/204/205), and verify crypto-agility.
4. **SP 800-63-4 AuthN & Recovery Audit (`A07:2025`):** Enforce ≥15-char 1FA / ≥8-char MFA, no composition/expiry rules, breached-password blocklists, phishing-resistant FIDO2/passkey option at AAL2, device-bound hardware crypto at AAL3, number-matching push, and hardened recovery.
5. **NHI Top 10:2025 & Workload Identity Audit (`NHI1`–`NHI10`):** Flag dormant/leaked/overprivileged/reused machine accounts; design migration to per-workload SPIFFE/SPIRE SVIDs, OIDC WIF, or Vault dynamic secrets.

## Safety Constraints & Escalation
- Strictly passive inspection; redact all private keys, salts/peppers, and tokens (`[REDACTED:<TYPE>]`).
- Pivot to `sec-blue-team-ir-and-forensics` if production signing/KMS keys or password DBs show signs of exposure.
