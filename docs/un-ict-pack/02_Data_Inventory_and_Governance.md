# Data Inventory, Roles & UN Privileges and Immunities Brief
## UN House Abuja Visitor Management System (UNVMS)

**Document Reference:** UNVMS-ICT-02  
**Prepared for:** UN House Abuja — ICT Management, UNDSS, Common Services & UN Legal  
**Date:** December 2026  

---

## 1. Governance: Data Controller, Data Processor & Ownership

Data protection for a United Nations compound is a **legal and institutional governance question**, not merely a cloud storage question. Below is the proposed allocation of roles for UN ICT and UN Legal review:

| Governance Role | Entity | Responsibilities & Boundaries |
| :--- | :--- | :--- |
| **Data Controller** | **United Nations (UN Common Services / UN House Abuja)** | Retains exclusive legal ownership and control over all visitor, contractor, staff, watchlist, and audit data; determines purpose, retention, access roles, and hosting jurisdiction. |
| **Data Processor** *(Transitional / Commissioning)* | **Skill Schule Limited (SSLabs)** | Processes data strictly under written UN instructions during development, testing, and approved commissioning. Prohibited from using, copying, analyzing, selling, or transferring any data for any secondary purpose. |
| **Target Steady-State** | **100% UN-Controlled Infrastructure / Project** | Upon production approval, Skill Schule Limited recommends transferring full cloud project ownership (GCP/Firebase Organization or UNICC tenant) — or deploying the self-hosted `un-vms/` container inside UN infrastructure — so the vendor holds **zero standing access to production personal data**. |

### Recognition of UN Privileges and Immunities (1946 Convention)

Skill Schule Limited expressly acknowledges and agrees that:
1. All data processed by or stored within UNVMS constitutes **property and archives of the United Nations**, inviolable wherever located pursuant to **Article II, Sections 3 and 4 of the 1946 Convention on the Privileges and Immunities of the United Nations**.
2. Nothing in the deployment, software configuration, or any subsequent contract shall be deemed a waiver, express or implied, of any of the privileges and immunities of the United Nations.
3. Should Skill Schule Limited ever receive a third-party, regulatory, or governmental request for access to UNVMS data, it shall **immediately notify the United Nations** (unless legally prohibited from doing so) and shall not disclose data without express written UN authorization.
4. **Cloud Sub-Processor Reality (Honest Note):** If UN ICT elects **Hosting Option A (Google Cloud / Firebase)**, data rests on Google infrastructure subject to Google's Cloud Data Processing Addendum (CDPA) unless hosted under an existing UN/UNICC enterprise agreement with Google (which incorporates UN privileges & immunities clauses). If UN ICT requires strict immunity guarantees without relying on a commercial Google Firebase project, **Option B (UNICC-managed tenant)** or **Option C (Self-hosted UN infrastructure using `un-vms/`)** eliminates commercial sub-processor exposure entirely.

---

## 2. Explicit Data Minimization — What UNVMS NEVER Collects or Stores

| Data Category | Policy in Codebase | Verification |
| :--- | :--- | :--- |
| **Photo ID Scans / Biometrics / Facial Recognition** | **NEVER collected or stored.** Gate officers inspect physical photo IDs in person and record only the ID type (e.g., NIN, Passport) and optionally a reference check. No Firebase Storage uploads are used by the application. | Verified across `un-house-access.html` and `firestore.rules` |
| **UN Staff Passwords** | **NEVER collected or stored** (in Cloud edition). Authentication uses federated OIDC (target: Microsoft Entra ID) or passwordless links. | Verified in `firebase-app/public/login.html` |
| **Third-Party Analytics, Ads, or Geo-IP Trackers** | **NONE.** All third-party IP lookup calls (`ipapi.co`, `api.ipify.org`) and trackers have been removed from the codebase and blocked by Content Security Policy (`firebase.json`). | Verified in `firebase-app/firebase.json` |
| **AI / LLM Processing of Visitor Data** | **OFF by default.** The optional `assistant` and `readList` Cloud Functions are locked behind server-side `config/features` flags (`false` by default) and require explicit admin activation and a separate API key. They can be permanently deleted from the codebase if UN ICT prohibits AI features. | Verified in `firebase-app/functions/index.js` lines 230–292 |

---

## 3. Complete Field-by-Field Data Inventory (Code-Verified)

Every Firestore collection defined in `firebase-app/firestore.rules` is listed below with its exact stored fields, purpose, server-enforced role visibility, and retention rule.

*(Note: Currently, all authenticated database rules are locked exclusively to `skillschule@gmail.com` for staging review. Production role access below reflects the target RBAC model encoded in `firestore.rules`.)*

| Collection | Exact Fields Stored | Purpose | Who Can Read (Server-Enforced) | Retention & Deletion |
| :--- | :--- | :--- | :--- | :--- |
| **`visitors/{id}`** | `ref`, `name`, `org`, `phone`, `visitorEmail`, `type` (`visitor`/`vip`/`contractor`), `host`, `hostEmail`, `backupHost`, `agency`, `building`, `room`, `expected`, `purpose`, `vehicle`, `escort`, `restricted`, `idType`, `tag`, `tagReturned`, `status`, `arrivedAt`, `inAt`, `outAt`, `accessFrom`, `accessTo`, `requestedBy`, `requestedByUid`, `decidedBy`, `decidedByUid`, `decidedAt`, `rejectReason`, `watchFlag`, `watchReason`, `watchOverride`, `extendedUntil`, `extendedBy`, `extendedNote`, `hostPermittedBy`, `hostReply`, `log[]` (append-only action history) | Core visitor pre-registration, UNDSS clearance, gate check-in, reception routing, overstay control, and evacuation muster roll. | Operational roles (`admin`, `sec_admin`, `sec_deputy`, `approver`, `gate`, `docs`, `reception`, `vip`); `host` can read **only their own guests** (`requestedByUid == uid` or matching `hostEmail`). | Automated daily purge (`functions/index.js` `retention` job, `02:00 Africa/Lagos`) deletes `out` and `rejected` records older than **`RETENTION_DAYS` (default: 365 days, configurable to UN ICT policy, e.g., 90 or 180 days)**. Client-side deletion is forbidden (`allow delete: if false` except example records). |
| **`passes/{code}`** | `visitorId`, `ref`, `name`, `org`, `host`, `agency`, `type`, `building`, `room`, `vehicle`, `escort`, `zone`, `category`, `purpose`, `expected`, `validUntil`, `status`, `tag`, `arrivedAt`, `inAt`, `outAt`, `requestedByUid`, `createdAt`, `createdBy`, `revoked`, `group`, `members[]` (max 60), `violations`, `emailHash`, `emailHint`, `phoneHash`, `hostEmailHash` | Digital QR pass presented by visitor at gate. Document ID is a ≥32-character random cryptographic token. Visitor email/phone are stored only as SHA-256 hashes/hints, not plaintext. | Direct single-doc lookup (`get`) by bearer of the random ≥32-char token; staff list scoped by role (`host` sees own passes only). | Valid until `validUntil` (max 1 year in rules; same-day `23:59` for standard visits). Revocable immediately (`revoked: true`). Purged alongside retention schedule *(Note: add pass purge to `retention` job before production)*. |
| **`invites/{token}`** | `hostUid`, `status` (`open`/`submitted`/`used`/`cancelled`), `expires`, `lockHash` (optional SHA-256 of visitor email/phone), `submittedAt`, `visitorId`, `usedAt`, `guest.{name, org, phone, vehicle, email, expected, purpose, agreedAt, agreement, lang, lockProof}` | Single-use pre-registration link sent to external guest. Default expiry: **72 hours** in UI (server-enforced hard cap: **14 days**). | Single-doc `get` by bearer of ≥16-char token; staff list scoped (`host` sees own invites only). | Transitions `open → submitted → used/cancelled`; single submission enforced by server rules. *(Note: add expired-invite purge to `retention` job before production.)* |
| **`staff/{uid}`** | `email`, `name`, `role` (`admin`, `sec_admin`, `sec_deputy`, `approver`, `gate`, `docs`, `reception`, `vip`, `host`, `pending`), `agency`, `active` (boolean) | Role-based access control directory mapping authenticated UN identities to compound roles. | Own record (`uid == request.auth.uid`) or active staff. Role changes restricted to `admin` / `sec_admin`. | Deactivated (`active: false`) upon staff departure; never deleted by client (`allow delete: if false`) to preserve audit referential integrity. |
| **`watchlist/{id}`** | `name`, reason/notes, active status | UNDSS security screening list. Server-side triggers (`watchlistOnCreate`, `watchlistSweep`) flag matching visitors (`watchFlag: true`), blocking gate admission without FSM override. | Operational security/gate/reception roles only. **Hosts have zero access.** Writable only by `admin`, `sec_admin`, `sec_deputy`, `approver`. | Retained per UNDSS security retention directive; reviewed periodically by FSM. |
| **`contractors/{id}`** & **`contractorRequests/{id}`** | Company `name`, `workers[]` (max 200 per company; max 50 per request), `companyId`, `from`/`to` dates (max 90-day window), `requestedByUid`, `status`, `decidedBy`, `decidedByUid`, `decidedAt`, `decisionNote`, `revokedBy`, `revokedAt` | Pre-vetted contractor rosters and time-bounded access clearances with strict separation of duties (`cur().requestedByUid != request.auth.uid`). | Active staff (`read`); create/decide/revoke restricted to `admin`, `sec_admin`, `sec_deputy`. | Retained per UN Common Services facility contract lifecycle; access automatically expires at `accessTo`. |
| **`rollcalls/{id}`** | Emergency muster timestamps, on-site headcount status | Evacuation muster tracking for everyone currently on compound. | Operational security/gate/reception roles only. | Retained per UNDSS safety audit schedule; client deletion disabled (`allow delete: if false`). |
| **`deliveries/{id}`**, **`handovers/{id}`**, **`dob/{id}`**, **`parking/{id}`** | Operational gate logs (parcel/courier delivery log, shift handover notes, Daily Occurrence Book entries, visitor vehicle parking slot) | Routine physical security station operations at UN House Abuja gates. | Operational security/gate/reception roles only (hosts excluded). | Retained per UNDSS station logbook policy (default 365 days). |
| **`events/{id}`** & **`assets/{id}`** | Meeting/conference event metadata; equipment/asset gate pass metadata | Group event pre-clearance and authorized equipment movement in/out of compound. | Active staff (`read`/`create`/`update`). | Retained per UN Common Services operational log policy. |
| **`audit/{id}`** | `at` (server timestamp), `visitorId`, `ref`, `visitorName`, `action`, `statusFrom`, `statusTo`, `changes` (field diffs), `actorUid`, `actorType`, `actor.{name, role, email}`, `clientNote`, `clientNoteMatchesActor` | **Immutable server-side forensic audit trail** written exclusively by Cloud Function `auditVisitors` (`allow write: if false` for all clients). | `admin`, `sec_admin`, `sec_deputy`, `approver` only. | Append-only; client write/delete strictly prohibited (`allow write: if false`). Retained per UN audit policy (typically 1–3 years). |
| **`accessLogs/{id}`** & **`accessBlocks/{id}`** | `uid`, `who`, `role`, `agency`, `email`, `at`, `device`, `tz`, `authMethod`, `suspicious`, `suspicionReason`, `blocked`, `blockedReason`, `blockedBy`, `blockedAt` *(Note: `ip`/`location`/`countryCode` fields remain in schema for optional server-side enrichment, but client geo-IP lookups are disabled)* | UNDSS FSM session telemetry and instant server-side account suspension (`isNotBlocked(uid)` checked inside `isStaff()` on every Firestore read/write). | `admin`, `sec_admin`, `sec_deputy` (plus user's own `accessBlocks/{uid}` doc for immediate UI sign-out). | `accessLogs` delete forbidden (`allow delete: if false`). `accessBlocks` managed exclusively by security admins. |
| **`config/setup`**, **`config/settings`**, **`config/features`** | Initial admin UID; public visitor rules text & building/agency lists; boolean switches (`ai`, `handwriting`) | Application governance and feature kill-switches. | `config/settings` public read (for visitor rules page); `setup` & `features` signed-in read, admin-only write. | Persistent configuration; no visitor PII stored. |

---

## 4. Hosting Region & Sub-Processor Register (Current Firebase Architecture)

| Component | Sub-Processor | Purpose | Region / Data Residency | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Database & Authentication** | Google LLC (Firebase / Google Cloud Platform, Project `unhouse-vms-abj26`) | Cloud Firestore database & Firebase Authentication | **Cloud Functions:** `europe-west1` (Belgium, EU) hardcoded in `functions/index.js`.<br>**Firestore Database Region:** `[VERIFY IN FIREBASE CONSOLE: e.g., eur3 (Europe Multi-Region) or europe-west1 — confirm before sending]` | Active in staging; **eliminated entirely if Option C (Self-Hosted `un-vms/`) is selected.** |
| **Static Web Hosting & CDN** | Google LLC (Firebase Hosting) | Serves static HTML/CSS/JS over HTTPS (TLS 1.2/1.3) with HSTS and CSP headers | Global CDN edge (no personal data cached; `Cache-Control: no-cache, no-store` on HTML) | Active in staging |
| **Transactional Email (SMTP)** | Configurable (`SMTP_HOST` in `functions/.env`) | Host arrival notifications, approval alerts, digital pass links | **Recommended:** UN Microsoft 365 / Exchange Online SMTP relay (`smtp.office365.com`). Currently defaults to configurable SMTP secret; **not active unless Cloud Functions are deployed**. | Configurable per UN ICT policy |
| **Static Frontend Libraries (CDN)** | Cloudflare (`cdnjs.cloudflare.com`), jsDelivr (`cdn.jsdelivr.net`), Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) | Client-side QR rendering, PDF/CSV export libraries, typography | Static public JS/font assets only — **zero UN or visitor data is sent to these CDNs**. Can be bundled locally (`'self'`) on request so zero third-party CDNs are loaded. | Active; self-bundling available if required by UN ICT |
| **Optional AI Services** | Google Gemini API (`generativelanguage.googleapis.com`) | Optional operations Q&A / handwritten list OCR | **DISABLED by default** (`config/features` = `false`, no API key required). Can be stripped completely from the codebase. | Off by default |
| **Optional Teams Webhooks** | Microsoft Azure Logic Apps / Power Automate (`*.logic.azure.com`) | Optional reception arrival cards in UN Microsoft Teams | **DISABLED by default** (`window.TEAMS_CONFIG.receptionWebhookUrl = ""`). | Off by default |

---

## 5. Honest Operational Gaps Flagged for the Working Session

To maintain full transparency with UN ICT, the following items are **known open engineering tasks** that should be verified or resolved prior to any production pilot:

1. **Firestore Database Region Confirmation:** While `functions/index.js` targets `europe-west1`, the exact Firestore database location provisioned in project `unhouse-vms-abj26` must be confirmed in Firebase Console and aligned with UN data residency requirements.
2. **Cloud Functions Deployment Status:** The automated `retention` purge, server-side `auditVisitors` trigger, and `watchlistOnCreate` sweep are implemented in `firebase-app/functions/index.js` (Node 22), but require Firebase Blaze billing (or migration to UNICC / self-hosted `un-vms/`) to run live.
3. **Pass & Invite Automated Purge Extension:** The current `retention` Cloud Function purges old `visitors` documents (`out`/`rejected`). Before production go-live, we recommend extending the same scheduled job to also purge expired `passes` and `invites` documents so no residual visitor references remain after the retention window.
4. **Optional Self-Bundling of Frontend Libraries:** If UN ICT firewall policy prohibits loading static libraries from `cdnjs.cloudflare.com`, `cdn.jsdelivr.net`, or `fonts.googleapis.com`, all JS/font assets can be vendored locally into `public/vendor/` within one working day.
