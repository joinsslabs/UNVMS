# Vendor Capability & Senior Delivery Team Brief
## Skill Schule Limited (SSLabs Engineering Division)

**Document Reference:** UNVMS-ICT-01  
**Prepared for:** UN House Abuja — ICT Management, UNDSS & Common Services  
**Date:** December 2026  

---

## 1. Corporate Identity & Legal Registration

**Skill Schule Limited** is a Nigerian-incorporated cloud engineering, enterprise software, and technical capacity-building company operating two distinct divisions:
- **SSLabs (`joinsslabs.com`):** Senior software engineering, cloud architecture, and civic/enterprise product delivery. **This division is solely responsible for the UN House Abuja Visitor Management System (UNVMS).**
- **SKILL.SCH (`skill-sch.com`):** Technical workforce development and cloud certification education. *(Maintained operationally separate from enterprise delivery; see Section 4 below.)*

| Corporate Attribute | Details |
| :--- | :--- |
| **Registered Legal Name** | Skill Schule Limited |
| **Engineering Division** | SSLabs (`https://joinsslabs.com`) |
| **Operational History** | Operating since 2018; incorporated as a Limited Liability Company in June 2025 (Federal Republic of Nigeria) |
| **CAC Registration Number** | `[TO BE COMPLETED BEFORE SENDING: Insert RC Number]` |
| **Tax Identification Number (TIN)** | `[TO BE COMPLETED BEFORE SENDING: Insert FIRS TIN]` |
| **Registered Office Address** | `[TO BE COMPLETED BEFORE SENDING: Insert Registered Nigeria Address]` |
| **UNGM Registration Status** | `[TO BE COMPLETED BEFORE SENDING: Registered — UNGM ID #______ / In Progress / Available Upon Request]` |
| **Primary Technical & Security Contact** | `security@joinsslabs.com` / `hello@joinsslabs.com` |
| **Data Privacy & Legal Contacts** | `privacy@joinsslabs.com` · `legal@joinsslabs.com` |
| **Partner Credentials** | OpenEDG Education Partner (`Org ID: 2026/2074`, 2026–2027); Cloud Partner Credentials: `[TO BE COMPLETED: Insert verifiable Microsoft Partner ID / Azure MVP public profile URL / AWS or GCP Partner ID]` |

*Copies of the Certificate of Incorporation (CAC), Memorandum & Articles of Association, Tax Clearance Certificate, and Board-ratified Governance Policies are available for formal UN procurement and ICT vendor verification.*

---

## 2. Senior Delivery Team Assigned to UNVMS

UNVMS is architected, coded, and maintained exclusively by senior engineering leadership. **No trainees, bootcamp participants, or student interns have access to UNVMS source code, deployment pipelines, cloud consoles, or data.**

| Name | Role on UNVMS | Core Qualifications & Responsibilities |
| :--- | :--- | :--- |
| **Raphael Gab-Momoh** | **Principal Cloud & DevOps Architect** *(Founder & CEO)* | Senior Cloud & DevOps Engineer, Microsoft Certified Trainer (MCT), Azure Cloud MVP, FinOps Architect. Leads security architecture, Microsoft Entra ID federation, CI/CD, cloud/container deployment, and UN ICT technical liaison. |
| **Dumka Esaenwi, PhD** | **Chief Technology Officer (CTO) & Systems Lead** | PhD-level systems and platform architect. Leads infrastructure architecture, backend reliability, data governance controls, security testing, and on-premises/UNICC migration readiness. |
| **Dedicated Security / Legal Liaison** | **Governance & Compliance Coordination** | Handles DPIA/DPA documentation, NDPA 2023 alignment, responsible disclosure (`/.well-known/security.txt`), and UN procurement compliance via `privacy@joinsslabs.com` and `legal@joinsslabs.com`. |
| **Project Coordination Lead** | `[TO BE COMPLETED: Insert Name & Role — e.g., Jim Odey / Delivery Lead]` | Day-to-day coordination with UN House Abuja Common Services and UNDSS focal points. |

---

## 3. Corporate Governance & Compliance Framework

Skill Schule Limited maintains a Board-ratified institutional compliance register (100% ratified; reviewed May 2026) aligned with international donor and UN vendor integrity expectations:

| Policy Code | Policy Area | Alignment Standard |
| :--- | :--- | :--- |
| **POL-ABAC-02** | Anti-Bribery & Anti-Corruption | Zero-tolerance procurement integrity standard |
| **POL-AML-03** | Anti-Money Laundering & Counter-Terrorist Financing | Financial Action Task Force (FATF) aligned |
| **POL-SG-01** | Safeguarding & Protection from Sexual Exploitation and Abuse | UN PSEA / UNCRC aligned |
| **POL-COC / COI / WB** | Code of Conduct, Conflict of Interest & Whistleblower | Includes independent Ombudsperson reporting channel |

---

## 4. Separation of Enterprise Engineering From Training Operations

Because Skill Schule Limited operates both an engineering lab (**SSLabs**) and an education academy (**SKILL.SCH**), we explicitly state our operational boundary for UN ICT assurance:

- **Strict Personnel Segregation:** Only named, senior SSLabs engineers listed in Section 2 hold repository, deployment, or administrative permissions for UNVMS.
- **No Training Reuse:** UN House Abuja data, schemas, operational procedures, or security configurations are never used in training cohorts, labs, or public demonstrations.
- **Dedicated Security Controls:** Source repositories enforce static application security testing (CodeQL SAST, Semgrep OWASP rules, automated secret/PII scanning) and server-side security rule unit tests (`firebase-app/test/firestore.rules.test.js`).
- **Full Handover Model:** Skill Schule Limited is prepared to transfer full cloud project ownership (or hand over containerized source code for UN-internal hosting) so UN ICT holds 100% administrative control and vendor dependency can be terminated cleanly at any time.

---

## 5. Relevant Engineering Experience & Reference Systems

SSLabs builds auditable, high-integrity civic and operational software engineered for low-bandwidth and high-accountability environments in Nigeria:

| System | Status | Technical Architecture & Relevance to UNVMS |
| :--- | :--- | :--- |
| **Election Watch** | Live Production | Independent civic-tech verification platform utilizing SHA-256 cryptographic fingerprinting, immutable audit trails, and role-segregated reporting pipelines. |
| **CorridorWatch NG** | Pilot-Ready | Multilingual hazard alert and reporting system built with tamper-evident SHA-256 ledgering and mobile-first low-bandwidth delivery. |
| **TradeLedger NG** | Pilot-Ready | Hash-chained transactional record-keeping engine designed for operational auditability and offline resilience. |
| **UNVMS Dual-Runtime** | Staging / Under Review | Built in two complete architectures: (1) Cloud Serverless (Firebase/Firestore + Cloud Functions) and (2) Self-Hosted Container (`un-vms/`: Node.js 22, built-in SQLite, Docker, Server-Sent Events) with zero external cloud dependencies. |

### Verifiable Institutional References

`[TO BE COMPLETED BEFORE SENDING: Provide 2–3 verifiable client or partner contacts who can confirm engineering delivery and professional reliability:]`

1. **Organisation:** `[Organisation Name]` · **Contact:** `[Name, Title]` · **Email/Phone:** `[Contact]` · **Scope:** `[Brief description of work delivered]`
2. **Organisation:** `[Organisation Name]` · **Contact:** `[Name, Title]` · **Email/Phone:** `[Contact]` · **Scope:** `[Brief description of work delivered]`

---

## 6. Engagement Commitment

Skill Schule Limited welcomes formal due diligence, architecture review, and penetration testing by UN ICT / OICT or UNICC. We do not seek production deployment prior to formal UN ICT written approval and will pause, modify, or migrate the system to match UN ICT's stated standards.
