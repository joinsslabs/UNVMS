# UN House Abuja Visitor Management System (UNVMS)
## UN ICT & UNDSS Technical Working Session Pack

**Prepared by:** Skill Schule Limited (SSLabs Engineering Division)  
**Prepared for:** United Nations House Abuja — ICT Management, UNDSS & Common Services  
**Project / Application:** UN House Abuja Visitor Management System (`https://unhousengvms.com`)  
**Repository Reference:** `UNVMS`  
**Date:** December 2026  
**Document Status:** Draft for Technical Review & Alignment (No Production Go-Live Without Formal UN ICT Sign-Off)

---

## Purpose of This Pack

This technical pack has been prepared in direct response to UN ICT Management's request for structured, written technical documentation covering **vendor verification, data protection governance, identity architecture, and hosting options** prior to any operational deployment at UN House Abuja.

Our position is straightforward:

1. **UN ICT sets the architecture and compliance requirements.** We are not asking UN ICT to approve a fixed design over email. We are requesting a joint technical working session so UN ICT can review every component, flag gaps, and specify its required identity and hosting model.
2. **Current production sign-in is locked down pending review.** Public staff sign-in on `unhousengvms.com` is closed and database access is restricted exclusively to a single developer test account (`skillschule@gmail.com`) until UN ICT approves the target architecture.
3. **Full flexibility on identity and hosting.** Whether UN ICT prefers (A) the current cloud architecture under formal UN ownership with Microsoft Entra ID SSO, (B) deployment inside a UNICC-managed cloud tenant, or (C) self-hosting on UN infrastructure, Skill Schule Limited will implement and hand over the approved architecture.

---

## Contents of This Pack

| # | Document | Purpose | Key Questions Answered |
| :- | :--- | :--- | :--- |
| **01** | [01_Vendor_Capability_and_Delivery_Team.md](./01_Vendor_Capability_and_Delivery_Team.md) | **Vendor Capability & Senior Delivery Team** | Who Skill Schule Limited / SSLabs is, legal/governance standing, named senior engineers (zero student/intern access), and relevant civic/enterprise systems. |
| **02** | [02_Data_Inventory_and_Governance.md](./02_Data_Inventory_and_Governance.md) | **Field-by-Field Data Inventory & Governance** | Every Firestore collection and field stored, what is **never** collected (ID scans, staff passwords), retention, Data Controller vs. Processor roles, sub-processors, and **1946 UN Privileges & Immunities**. |
| **03** | [03_Draft_DPIA_and_DPA_Outline.md](./03_Draft_DPIA_and_DPA_Outline.md) | **Draft DPIA & Draft DPA Term Sheet** | Alignment with UN HLCM Personal Data Protection & Privacy Principles and Nigeria Data Protection Act (NDPA 2023), honest risk register (active controls vs. open items), and a draft DPA outline for UN Legal. |
| **04** | [04_Hosting_and_Identity_Options.md](./04_Hosting_and_Identity_Options.md) | **Identity Federation & Hosting Options (1-Page Matrix)** | Honest acknowledgment that email-link sign-in is a stopgap; Microsoft Entra ID (OIDC/SAML) integration plan; crisp 3-option hosting comparison (Cloud + transfer, UNICC tenant, or UN self-hosted). |
| **05** | [05_Change_Request_Allowlisting.md](./05_Change_Request_Allowlisting.md) | **Corrected Network & Email Allow-Listing CR** | Technically accurate firewall/DNS/mail allow-listing template (**hold submission until after the working session** — not required if Entra ID SSO or UN self-hosting is selected). |

**Supporting Technical References Already in Repository:**
- Microsoft Entra ID SSO Configuration Guide: `docs/UN_ICT_Entra_ID_SSO_Guide.md`
- Server-Enforced Database Security Rules: `firebase-app/firestore.rules`
- Firestore Rules Unit Test Suite: `firebase-app/test/firestore.rules.test.js`
- Self-Hosted Node.js + SQLite + Docker Edition: `un-vms/README.md` and `un-vms/Dockerfile`
- Public Security & Privacy Summary: `https://unhousengvms.com/trust`

---

## Proposed 45-Minute Technical Working Session Agenda

1. **Governance & Process Alignment (5 min)** — Confirm UN ICT focal point, UN Common Services business sponsor, and required sign-off gates.
2. **Identity & Access Management Decision (10 min)** — Confirm Microsoft Entra ID (OIDC/SAML) app registration approach vs. alternative UN identity requirements (retiring email-link stopgap).
3. **Hosting & Data Residency Decision (10 min)** — Select Option A (Managed Cloud + UN project ownership), Option B (UNICC-managed tenant), or Option C (On-Premises / UN-hosted Docker `un-vms/`).
4. **Data Protection, DPIA & Legal Review (10 min)** — Walk through the field-by-field data inventory, retention policy, and hand over Draft DPA Term Sheet to UN Legal / Data Protection focal point.
5. **Controlled Pilot & Acceptance Criteria (10 min)** — Agree on written technical requirements, optional read-only sandbox evaluation using synthetic test data, and next milestones.

**Target Outcomes of the Working Session:**
- [ ] Named UN ICT technical focal point assigned.
- [ ] Written list of UN ICT mandatory requirements (identity, hosting, network, legal).
- [ ] Agreed path for controlled pilot (synthetic data only) or architecture rework prior to commissioning.

---

## Pre-Submission Checklist (Internal — Remove Before Sending to UN ICT)

Before exporting or sending this pack to the sponsor / UN ICT Manager, complete these verification checks so every factual field is filled and confirmed:

- [ ] **Document 01 (`01_Vendor_Capability_and_Delivery_Team.md`):** Fill in CAC RC Number, Tax Identification Number (TIN), Registered Nigerian Office Address, UNGM registration status/ID, Microsoft Partner ID / Azure MVP verification URL, and 2–3 named institutional references.
- [ ] **Document 02 (`02_Data_Inventory_and_Governance.md`):** Verify the exact Cloud Firestore database location in Firebase Console → Firestore Database → Settings (e.g., `eur3 (europe-west)` vs. `nam5`) and update the `[VERIFY IN FIREBASE CONSOLE]` marker.
- [ ] **Document 02 & 03:** Confirm whether `firebase-app/functions/index.js` (automated 365-day retention purge, server-side `audit` log, watchlist sweep, SMTP alerts) is currently deployed on a Blaze billing plan or staged pending UN ICT hosting decision.
- [ ] **Document 05 (`05_Change_Request_Allowlisting.md`):** Confirm whether custom SMTP (`no-reply@unhousengvms.com` with SPF/DKIM/DMARC) is configured in Firebase Authentication → Templates, or if Firebase's default sender (`noreply@unhouse-vms-abj26.firebaseapp.com`) is active. **Do not submit Document 05 until UN ICT confirms whether Option A + email-link is even wanted.**
- [ ] **GitHub Repository Privacy:** Confirm `joinsslabs/UNVMS` is switched back to **Private** once local sync is complete.
- [ ] **Stakeholder Alignment:** Clarify Opeoluwa's formal title/role and route this pack through the UN sponsor rather than bypassing the UN ICT Manager.
