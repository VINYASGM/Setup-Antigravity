---
name: sec-network-and-os-hardening
description: >-
  Audits and hardens networks, firewalls, DNSSEC, VPNs, Suricata/Zeek/JA4, Linux CIS/SSH/MAC/seccomp/auditd, and Windows CIS/LAPS/Credential Guard/ASR. Use for host/network baselines or PCAPs; not for active port scans (sec-authorized-pentest-and-validation).
---

# Network & Operating System Hardening Specialist (`sec-network-and-os-hardening`)

## Purpose
Assess and harden network boundaries, transport security, and Linux/Windows operating system configurations against CIS Benchmarks, DISA STIGs, and Zero Trust microsegmentation while analyzing passive network telemetry.

## Scope & Invocation Conditions
- **Invoke when:** Reviewing server provisioning scripts (Ansible/Packer/cloud-init/GPO/DSC), SSH/firewall/sysctl configs, Linux/Windows hardening postures, network segmentation, DNS/VPN/WPA3 configs, or offline PCAP/Zeek/Suricata logs.
- **Non-Use Conditions / Do NOT Use When:** Running active `nmap`/`masscan` discovery (`sec-authorized-pentest-and-validation`), auditing Kubernetes/cloud IAM (`sec-cloud-and-container-auditor`), or leading active incident response (`sec-blue-team-ir-and-forensics`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Target OS/version, functional role (bastion, DB, web, DC, workstation), CIS Level 1 vs. Level 2 target, and effective config exports (`sshd -T`, `sysctl -a`, `nft list ruleset`, GPO exports, offline PCAP/Zeek logs).
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`) mapped to CIS Benchmarks / CIS Controls v8.1 / NIST SP 800-53, role-aware IaC/GPO diffs with compatibility warnings, and verification commands.

## Execution Workflow
1. **Role & Baseline Determination:** Record OS/version and role (never apply identical rules blindly to a Domain Controller vs. web host—e.g., Credential Guard is unsupported on DCs).
2. **Effective Configuration Extraction:** Inspect effective merged runtime configs (`sshd -T`, active firewall rules, `getenforce`/`aa-status`, GPO RSoP) rather than guessing from single files.
3. **Network Exposure & Egress Check:** Map listening sockets (`ss -tulpn` / `Get-NetTCPConnection`), verify default-deny inbound and constrained egress, eliminate `0.0.0.0/0` on management/DB ports, and audit DNSSEC/DoH/DoT, WireGuard/IPsec, and passive Suricata/Zeek/JA4 telemetry.
4. **OS, Kernel & Identity Hardening Audit:**
   - **Linux:** Security updates, key-only SSH (`PermitRootLogin no`, `PasswordAuthentication no`), `sysctl` (`randomize_va_space=2`, `kptr_restrict=2`, `rp_filter=1`), AppArmor/SELinux Enforcing, `seccomp`, SUID/world-writable baselines, and `auditd` rules.
   - **Windows/AD:** Windows LAPS, LSA Protection (`RunAsPPL`) + Credential Guard + ASR (`9e6c4e1f-7d60-472f-ba1a-a39ef669e4b2`) + WDigest=0, disable SMBv1/LLMNR/NetBIOS/NTLMv1, SMB signing, RDP NLA, WDAC/AppLocker, and PowerShell Script Block Logging (4103/4104).
5. **Compatibility & Rollout Risk Check:** Flag breaking controls (legacy NTLM/SMBv1, Print Spooler, UEFI lock before LSA plug-in audit) and prescribe staged `audit -> enforce` rollout via IaC/GPO.

## Safety Constraints & Escalation
- Never apply SSH or firewall lock-downs without verifying out-of-band/bastion access and keeping a live test session open.
- Escalate immediately to `sec-blue-team-ir-and-forensics` if rogue SUID binaries, unauthorized `authorized_keys`, disabled `auditd`, or suspicious C2 flows appear.
