# CHANGE REQUEST: Network & Email Allow-Listing
## UN House Abuja Visitor Management System (UNVMS)

**Document Reference:** UNVMS-ICT-05  

> **IMPORTANT — HOLD SUBMISSION UNTIL AFTER THE UN ICT WORKING SESSION**  
> This Change Request is **only required if UN ICT elects Hosting Option A (Cloud) with email-link sign-in**.  
> - If UN ICT selects **Microsoft Entra ID SSO**, Section 4B (inbound sign-in email allow-listing) is **not required**.  
> - If UN ICT selects **Option B (UNICC)** or **Option C (Self-Hosted on UN Infrastructure)**, external Firebase/Google Cloud firewall rules in Section 4A are **not required**.

---

## 1. Request Summary

Request to allow outbound HTTPS web access (and, only if email-link sign-in is retained during an approved pilot, inbound authentication email) for the UN House Abuja Visitor Management System (`https://unhousengvms.com`) on UN network and mail infrastructure.

## 2. Request Metadata

| Field | Details |
| :--- | :--- |
| **Prepared by (Vendor Technical Lead)** | `[TO BE COMPLETED: Name, Role, Skill Schule Limited (SSLabs)]` |
| **UN Business Owner / Sponsor** | `[TO BE COMPLETED: UN Focal Point Name, Agency, Title]` |
| **Contact** | `[TO BE COMPLETED: Email / Phone]` |
| **Date Submitted** | `[TO BE COMPLETED: Date — after UN ICT working session]` |
| **Requested Completion Date** | `[TO BE COMPLETED: Date]` |

## 3. Purpose and Business Justification

The system manages visitor pre-registration, UNDSS security clearance, gate identity verification, and the live on-site muster roll for UN House Abuja. Once UN ICT authorizes a controlled pilot or production deployment on the cloud-hosted edition, staff devices on the UN network require outbound HTTPS access to load the application and authenticate.

---

## 4. Technical Changes Requested

### A. Outbound Web Access (Firewall / Proxy / DNS Filter — TCP 443 HTTPS Only)

**Required Core Application & Backend Origins (Verified Against Application CSP):**
- `unhousengvms.com`
- `www.unhousengvms.com`
- `unhouse-vms-abj26.firebaseapp.com` *(Firebase OAuth / authentication callback handler)*
- `*.googleapis.com` *(specifically `firestore.googleapis.com`, `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firebaseinstallations.googleapis.com`)*
- `www.gstatic.com` *(Firebase client SDKs)*

**Static Frontend Asset CDNs (Optional — Eliminated if UN ICT Requests Local Self-Bundling):**
- `fonts.googleapis.com` and `fonts.gstatic.com` *(web typography)*
- `cdnjs.cloudflare.com` and `cdn.jsdelivr.net` *(client-side QR rendering and CSV/PDF export libraries — no UN data is transmitted to these domains; Skill Schule Limited can self-host these under `unhousengvms.com` on request so they can be removed from this CR)*

**Optional Feature Origins (Include ONLY If Explicitly Enabled by UN ICT):**
- `europe-west1-unhouse-vms-abj26.cloudfunctions.net` *(only if optional HTTP Cloud Functions / booking API are enabled)*
- `*.logic.azure.com` / `*.webhook.office.com` / `*.powerplatform.com` *(only if UN ICT configures Microsoft Teams reception notification webhooks)*

*(Technical note: `*.firebaseio.com` is **not required** — the application uses Cloud Firestore over `firestore.googleapis.com`, not Firebase Realtime Database.)*

### B. Inbound Email (Microsoft 365 / Exchange Online) — *ONLY IF Email-Link Sign-In or External SMTP Alerts Are Approved*

- **Authentication Sign-In Link Sender:** `[CONFIRM BEFORE SUBMITTING: Either Firebase default sender noreply@unhouse-vms-abj26.firebaseapp.com OR configured custom SMTP sender no-reply@unhousengvms.com]`
- **Operational Notification Sender (Cloud Functions SMTP):** `[CONFIRM BEFORE SUBMITTING: Recommended to route via UN Microsoft 365 SMTP relay rather than an external mail server]`
- **Purpose:** One-time staff sign-in links (if Entra ID SSO is not yet enabled) and host visitor arrival/approval alerts.
- **Email Authentication Verification:** Prior to submitting this section, confirm live DNS records for the sending domain (**SPF, DKIM, and DMARC**) and attach `dig` / MXToolbox verification output for UN Messaging Admins.
- **Quarantine Check:** Release any messages from the verified sender address held in Microsoft Defender / Exchange Online quarantine during pilot testing.

---

## 5. Scope, Security Controls & Risk Profile

- **Outbound HTTPS Only (TCP 443):** No software is installed on UN endpoints, and **no inbound connections** into UN networks are required.
- **Identity Control:** Restricted to authorized UN agency staff (target: Microsoft Entra ID SSO registered in UN tenant; staging currently locked down pending ICT sign-off).
- **Pre-Registration Invite Controls:** Visitor pre-registration links are single-use, default to **72-hour expiry** in the UI (hard-capped at **14 days** server-side in `firestore.rules`), and support optional SHA-256 contact locking.
- **Data Minimization:** Physical photo IDs are inspected in person at the gate and are never uploaded, scanned, or stored digitally.
- **Auditability:** Registrations, approvals (with separation of duties), check-ins, and check-outs are recorded in an append-only audit trail.

## 6. Testing and Verification Plan

Following allow-list implementation during an approved test window, one UN ICT staff member (with vendor technical support on a call if requested) will verify:
1. Open `https://unhousengvms.com` from a UN network workstation and confirm clean page load with zero blocked network requests in Browser Developer Tools (Network tab).
2. Complete authentication via the approved method (Microsoft Entra ID SSO or approved pilot sign-in link) and confirm no proxy or mail quarantine blocks occur.
3. Confirm role-scoped access using a synthetic test visitor record.

## 7. Rollback Plan

Remove the allow-listed domains (and sender rule, if configured) from the UN firewall/proxy and Exchange Online configuration. No other UN systems or services are affected.

## 8. Operational Impact If Deferred

No impact on existing UN systems. UN House Abuja continues using current manual/paper visitor registration procedures until UN ICT approves the target architecture (Option A, B, or C).

## 9. Approvals

| Role | Name | Signature | Date |
| :--- | :--- | :--- | :--- |
| **UN Business Owner (Common Services / UNDSS)** | | | |
| **UN ICT / Network Security** | | | |
| **UN Messaging / Email Admin** *(if Section 4B applies)* | | | |
