# Draft Data Protection Impact Assessment (DPIA) & Draft DPA Outline
## UN House Abuja Visitor Management System (UNVMS)

**Document Reference:** UNVMS-ICT-03  
**Prepared for:** UN House Abuja — ICT Management, UNDSS, Common Services & UN Legal  
**Alignment Frameworks:** UN HLCM Personal Data Protection and Privacy Principles (2018) · Nigeria Data Protection Act (NDPA 2023)  
**Status:** Draft Baseline for UN Legal & UN ICT Review  
**Date:** December 2026  

---

## Part A: Draft Data Protection Impact Assessment (DPIA)

### 1. Processing Overview, Necessity & Proportionality

| DPIA Element | Assessment |
| :--- | :--- |
| **Operational Purpose** | Replace paper gate logbooks and uncoordinated email visitor requests at UN House Abuja with a pre-cleared, auditable visitor, VIP, and contractor access workflow supporting UNDSS physical security and emergency evacuation muster. |
| **Legal / Institutional Basis** | Legitimate operational mandate of UN Common Services and UNDSS physical premises security (compound access control, safety of UN personnel and guests, and emergency accountability). |
| **Data Subjects** | External compound visitors, official VIP guests, pre-vetted contractor workers, and resident UN agency staff acting as hosts, approvers, or gate/reception officers. |
| **Data Minimization** | Limited strictly to identity verification, host routing, and gate accountability (name, organization, contact details, host, purpose, visit window, physical tag number). **No photo ID scans, no biometrics, no staff passwords, and no third-party analytics/geo-IP tracking.** |
| **Notice to Visitors** | Visitors receiving a pre-registration link or viewing the public rules page (`/app?rules`) are informed of entry conditions, in-person ID inspection, and data handling before submission (`agreedAt` / `agreement` recorded). |

---

### 2. Risk Register & Control Verification (Active vs. Open Items)

*Every item below explicitly distinguishes controls verified in code today from open items requiring UN ICT alignment prior to production go-live.*

| # | Risk | Inherent Severity | Mitigating Controls & Current Status | Residual Risk |
| :- | :--- | :--- | :--- | :--- |
| **R1** | **Unverified / non-federated staff sign-in** (email-link stopgap lacks UN tenant offboarding & Conditional Access) | **High** | **Open — Target Fix Agreed:** Public staff sign-in is currently locked down. Target production design is **Microsoft Entra ID (OIDC/SAML)** registered in the UN tenant under UN ICT control so UN MFA, Conditional Access, and automatic offboarding apply. *(See Doc 04 & `docs/UN_ICT_Entra_ID_SSO_Guide.md`.)* | **Low** *(once Entra ID SSO is enabled)* |
| **R2** | **Unauthorized access to visitor or watchlist data** (e.g., host viewing other agencies' visitors or watchlist) | **High** | **Active in Code (`firestore.rules`):** Server-enforced RBAC across 9 roles. Hosts are restricted to their own visits (`requestedByUid == uid` or matching `hostEmail`); watchlist, roll calls, and audit logs are blocked for hosts. Automated rules test suite (`firestore.rules.test.js`) maintained. | **Low** |
| **R3** | **Self-approval or audit tampering** | **High** | **Active in Code (`firestore.rules` & `functions/index.js`):** Server rules enforce separation of duties (`o().requestedByUid != request.auth.uid`) on visit and contractor approvals; `visitors.log` is append-only; client deletes are blocked; server-only `audit` collection (`allow write: if false` for clients). *(Note: Cloud Functions deployment status to be confirmed for Option A.)* | **Low** |
| **R4** | **Compromised or departed staff account retaining access** | **High** | **Active in Code + Target SSO:** Server-side `isNotBlocked(uid)` check runs inside `isStaff()` on every database request, enabling immediate UNDSS FSM suspension via `accessBlocks/{uid}` or `staff/{uid}.active = false`. Full automated offboarding activates upon Entra ID federation. | **Low** |
| **R5** | **Exposure of sensitive government ID documents** | **High** | **Eliminated by Design:** Physical photo IDs are inspected in person at the gate and never photographed, uploaded, or stored digitally. Only ID type (e.g., Passport, NIN) is recorded. | **Very Low** |
| **R6** | **Commercial cloud jurisdiction & UN Privileges/Immunities** | **High** | **Open — UN ICT Decision Required:** Current staging runs on Google Cloud/Firebase (`europe-west1` Functions; exact Firestore region to be confirmed in Console). If commercial sub-processor terms do not satisfy UN Legal, the system can be moved into a **UNICC-managed tenant (Option B)** or **UN-hosted infrastructure (Option C)**. | **Controlled by Hosting Decision** |
| **R7** | **Excessive data retention** | **Medium** | **Active in Code / Extension Planned:** Scheduled `retention` job (`functions/index.js`, `02:00 Africa/Lagos`) purges completed/rejected visits older than `RETENTION_DAYS` (default 365 days, configurable to UN policy). **Open action before go-live:** Extend purge job to also clean expired `passes` and `invites` documents and verify live deployment. | **Low** |
| **R8** | **Unwanted external network or AI data egress** | **Medium** | **Active in Code:** Third-party geo-IP lookups removed; AI features (`assistant`, `readList`) are hard-disabled by default (`config/features = false`) and can be removed completely; optional static frontend libraries (`cdnjs`/`jsdelivr`/`fonts`) can be self-bundled (`'self'`) if required by UN ICT. | **Low** |

---

## Part B: Draft Data Processing Agreement (DPA) Term Sheet

*Prepared as a structured starting outline for UN Legal / Procurement adaptation into the United Nations General Conditions of Contract (UNGCC).*

| Clause | Proposed Term for UN Legal Review |
| :--- | :--- |
| **1. Parties & Roles** | **Data Controller:** United Nations (UN Common Services / UN House Abuja). **Data Processor (Transitional):** Skill Schule Limited (SSLabs), acting solely during authorized development, testing, or commissioning. |
| **2. Subject Matter & Purpose** | Processing is strictly limited to operating, configuring, or supporting UNVMS for UN House Abuja physical access control, UNDSS screening, and evacuation accountability upon documented UN instructions. |
| **3. Privileges and Immunities** | All UNVMS data, logs, and derivatives are archives and property of the United Nations under the **1946 Convention on the Privileges and Immunities of the United Nations**. Nothing in the agreement waives UN privileges or immunities. |
| **4. Confidentiality & Personnel** | Access restricted strictly to named, vetted senior SSLabs engineers bound by written confidentiality obligations. **Zero student, intern, or trainee access.** |
| **5. Sub-Processors** | No new sub-processors may be engaged without prior written UN authorization. Under Hosting Options B or C, Skill Schule Limited uses **zero commercial cloud sub-processors** for production data. |
| **6. Security Measures** | TLS 1.2/1.3 in transit, encryption at rest, server-enforced RBAC, separation of duties, immutable audit logging, static security scanning (CodeQL / Semgrep), and zero storage of ID scans or staff passwords. |
| **7. Breach Notification** | Skill Schule Limited shall notify UN ICT and UNDSS within **24 hours** of becoming aware of any confirmed or reasonably suspected security incident affecting UNVMS code, credentials, or data, and cooperate fully in containment and forensics. |
| **8. Data Subject Requests & Law Enforcement** | Any external request (individual, governmental, or judicial) received by Skill Schule Limited shall be referred immediately to the United Nations; no data shall be disclosed without express written UN authorization. |
| **9. Audit & Inspection Rights** | The United Nations (including OICT, OIOS, UNDSS, or UNICC) retains the right to inspect source code, security configurations, logs, and hosting environments at any time. |
| **10. Ownership, Export & Return/Deletion** | Upon completion of commissioning, termination, or UN request, Skill Schule Limited will transfer full administrative ownership of all environments/code, provide complete machine-readable exports (JSON/CSV), and permanently delete any residual vendor copies within **14 days**, certified in writing. |
