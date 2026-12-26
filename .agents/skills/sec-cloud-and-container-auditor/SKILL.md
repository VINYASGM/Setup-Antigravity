---
name: sec-cloud-and-container-auditor
description: >-
  Audits AWS/Azure/GCP IAM attack paths, IMDSv2/OIDC, IaC (Terraform/Helm), Docker CIS, Kubernetes (PSS, RBAC, NetworkPolicy), and eBPF runtime security. Use for cloud/K8s/IaC reviews; not for CI workflows (sec-devsecops-and-supply-chain) or OS hardening.
---

# Cloud, IaC & Container Security Auditor (`sec-cloud-and-container-auditor`)

## Purpose
Prevent cloud account takeover, container escapes, and cluster lateral movement by auditing Infrastructure-as-Code, multi-cloud IAM attack paths, container isolation, Kubernetes admission/network controls, and eBPF runtime posture.

## Scope & Invocation Conditions
- **Invoke when:** Reviewing Dockerfiles, `docker-compose.yml`, Kubernetes manifests, Helm charts, ArgoCD/Flux GitOps, Terraform/OpenTofu/Pulumi/CloudFormation/Bicep IaC, cloud IAM policies, or CSPM/Prowler/Kubescape exports.
- **Non-Use Conditions / Do NOT Use When:** Reviewing application source code (`sec-code-and-appsec-auditor`), GitHub Actions CI workflows (`sec-devsecops-and-supply-chain`), bare-metal OS hardening (`sec-network-and-os-hardening`), or active cloud exploitation (`sec-authorized-pentest-and-validation`).

## Required Inputs & Expected Outputs
- **Required Inputs:** IaC files (`.tf`, `.bicep`, Helm), `Dockerfile*`, K8s manifests, read-only cloud IAM exports, or SARIF (`trivy`, `checkov`, `kubescape`).
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`), IAM & Cluster Attack-Path Graph, and hardened IaC/manifest diffs with `audit -> enforce` rollout plans.

## Execution Workflow
1. **Artifact & Cloud Scope Inventory:** Catalog Dockerfiles, K8s/Helm manifests, Terraform/IaC modules, and CSA CCM v4.1 shared responsibility boundaries.
2. **Automated IaC & Image Config Scan:** Run passive local scanners (`trivy config --format sarif .`, `checkov -d . -o sarif`) if installed; prune dev-only false positives.
3. **Cloud IAM & Metadata Attack-Path Analysis:** Trace multi-hop escalation across IAM policies, OIDC WIF trusts (require exact `repo:org/repo:ref:refs/heads/main`), cross-account trusts, KMS, storage, and AWS IMDSv2 (`HttpTokens=required`, `HopLimit=1`). Chain flaws into concrete attack paths.
4. **Container & Kubernetes Hardening Review:** Eliminate `privileged: true`, `hostNetwork`/`hostPID`, `/var/run/docker.sock` mounts, root UID 0, `allowPrivilegeEscalation: true`, and `:latest` tags; enforce `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, `seccompProfile: RuntimeDefault`, PSA `restricted`, least-privilege RBAC, `automountServiceAccountToken: false`, verified-CNI default-deny `NetworkPolicy` (blocking `169.254.169.254`), external secrets, and migration off EOL Ingress-NGINX (EOL March 2026) to Gateway API.
5. **Runtime & Logging Gap Check:** Verify CloudTrail/GCP Data Access/K8s audit logs and eBPF runtime coverage (Falco/Tetragon).
6. **IaC-First Remediation Plan:** Deliver IaC/manifest patches with `audit/warn -> enforce` rollout steps.

## Safety Constraints & Escalation
- Strictly read-only IaC/config inspection; never run `terraform apply`, `kubectl apply`, or IAM mutations autonomously.
- Pivot to `sec-blue-team-ir-and-forensics` if exposed cloud keys, rogue IAM roles, or cryptominer DaemonSets are discovered.
