# Identity Federation & Hosting Options Brief
## UN House Abuja Visitor Management System (UNVMS)

**Document Reference:** UNVMS-ICT-04  
**Prepared for:** UN House Abuja — ICT Management & Common Services  
**Date:** December 2026  

---

## 1. Identity & Access Management (Moving Beyond Email-Link Sign-In)

We agree with UN ICT's assessment regarding staff authentication: **email-link sign-in restricted by email domain is a transitional stopgap, not institutional identity federation.**

Without federation, an external application appears to handle UN identities without an explicit trust relationship, UN Conditional Access, or automated offboarding when staff separate.

### Recommended Production Approach: Microsoft Entra ID (OIDC / SAML)

| Requirement | How It Works Under UN ICT Control |
| :--- | :--- |
| **Trust & Consent** | UN ICT registers UNVMS in the UN Microsoft Entra ID tenant (`App registrations`) and grants explicit admin consent. |
| **Zero Password Exposure** | UN staff authenticate directly against Microsoft Entra ID using their existing UN credentials, MFA, and Conditional Access policies. UNVMS never sees or stores passwords. |
| **Minimal Permissions** | Requests only basic OIDC sign-in scopes (`openid`, `profile`, `email`) — **no** mailbox, calendar, OneDrive, or directory read/write access. |
| **Instant Offboarding** | Disabling a staff account in Entra ID revokes re-authentication immediately; UNDSS can also terminate active database access in real time via server-side role/block controls. |
| **Removes Mail Allow-Listing** | Eliminates the need for UN Exchange Online to allow-list external sign-in link emails. |

*A step-by-step Entra ID configuration sheet is already prepared in `docs/UN_ICT_Entra_ID_SSO_Guide.md` for joint review with UN ICT.*

---

## 2. Hosting & Infrastructure Options

Skill Schule Limited does **not** require UN House Abuja to remain on our commercial cloud project. We are prepared to deliver under whichever hosting model UN ICT specifies:

| Option | Where Data Lives | Who Owns & Governs the Environment | Sub-Processor / Sovereignty Profile | Readiness & Transition Effort |
| :--- | :--- | :--- | :--- | :--- |
| **Option A: Current Cloud with Formal Approval & Ownership Transfer** | Google Cloud / Firebase (EU region — exact Firestore region to be confirmed with UN ICT) | Transferred to a **UN-owned GCP/Firebase project**; vendor admin access removed after handover | Uses Google Cloud under UN/GCP terms; requires UN ICT sign-off on cloud residency & firewall rules | **Ready now** — requires Entra ID registration, region verification, and ownership transfer |
| **Option B: UNICC-Managed Cloud Tenant** | UNICC-governed Azure, GCP, or AWS tenant | **UNICC / UN ICT** holds full tenant, network, identity, and billing control | Fully covered by UNICC institutional governance and UN privileges & immunities | **Short adaptation** — frontend + lightweight backend redeployed into UNICC tenant per UNICC specs |
| **Option C: Self-Hosted on UN Infrastructure** | UN House Abuja local server or UN-managed VM / container host | **UN ICT** owns the server, database, backups, TLS, and SMTP relay 100% | **Zero external cloud sub-processors** — all data remains strictly inside UN network boundaries | **Build already exists** — a standalone self-hosted edition (`un-vms/`) with zero Google Cloud dependency is already built in this repository and ready for UN ICT review |

---

## 3. Proposed Next Step: Controlled Evaluation Before Any Go-Live

1. **Keep production sign-in closed** until UN ICT selects its preferred identity and hosting option.
2. **If helpful for evaluation**, we can provide a **read-only or sandboxed demonstration using synthetic test data only** (zero real UN staff or visitor records) under conditions set by UN ICT.
3. **Our commitment:** Once UN ICT specifies its written requirements (Option A, B, or C + Entra ID configuration), Skill Schule Limited will implement the required changes and submit the environment for formal UN ICT verification prior to any operational pilot.
