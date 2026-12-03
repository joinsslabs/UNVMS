# UN House Abuja VMS — Microsoft Entra ID (Azure AD) SSO Activation Guide

**Audience:** UN ICT / OICT Identity & Access Management Administrators  
**Application:** UN House Abuja Visitor Management System (UNVMS)  
**Firebase Project ID:** `unhouse-vms-abj26`  
**Production Domains:** `https://unhousengvms.com` · `https://unhouse-vms.web.app`

---

## 1. Security & Minimal-Permission Guarantee

Activating Microsoft Entra ID Single Sign-On allows resident UN agency staff (`@un.org`, `@undp.org`, `@who.int`, `@unicef.org`, `@wfp.org`, `@unhcr.org`, `@unfpa.org`, `@ilo.org`, `@fao.org`, `@unwomen.org`, `@iom.int`, etc.) to sign in with their existing institutional identity — inheriting UN Conditional Access, MFA, and **automated staff offboarding**.

| Attribute | Configuration |
| :--- | :--- |
| **Protocol** | OpenID Connect (OIDC) / OAuth 2.0 Authorization Code Flow |
| **Requested Scopes** | `openid`, `profile`, `email` **ONLY** |
| **Mailbox / Calendar / Files Access** | **NONE** (`Mail.*`, `Calendars.*`, `Files.*`, `Directory.*` are never requested) |
| **Password Storage** | **Zero** — UN credentials never touch UNVMS servers or databases |
| **Offboarding & Revocation** | Disabled Entra ID accounts cannot re-authenticate; UNDSS FSM can also suspend active sessions immediately server-side via `staff/{uid}.active = false` and `accessBlocks/{uid}` |

---

## 2. Azure Portal App Registration Parameters (5-Minute Setup)

In **Microsoft Entra Admin Center** → **Identity** → **Applications** → **App registrations** → **New registration**:

1. **Name:** `UN House Abuja Visitor Management System`
2. **Supported account types:**
   - Single-agency deployment: *Accounts in this organizational directory only* (record your **Directory (tenant) ID**)
   - Multi-agency UN House deployment: *Accounts in any organizational directory (Multitenant)* (`organizations`), restricted by official UN email domain allowlist in Firebase Auth + `firestore.rules`
3. **Platform:** `Web`
4. **Redirect URI(s):**
   ```text
   https://unhouse-vms-abj26.firebaseapp.com/__/auth/handler
   https://unhousengvms.com/__/auth/handler
   ```
5. **Certificates & secrets:** Create a **Client Secret** (recommended rotation: 12 months) and copy its **Value** along with the **Application (client) ID**.
6. **API permissions:** Verify only the default `User.Read` / OIDC `openid`, `profile`, `email` delegated permissions are present. Grant admin consent if required by tenant policy.

---

## 3. Firebase Console Activation

In **Firebase Console (`unhouse-vms-abj26`)** → **Authentication** → **Sign-in method** → **Add new provider** → **Microsoft**:

1. Toggle **Enable** ON.
2. Paste **Application (client) ID** and **Application client secret** from Azure.
3. Confirm the Firebase callback URL matches the Redirect URI registered in Azure above.
4. Under **Authentication → Settings → Authorized domains**, ensure `unhousengvms.com` and `unhouse-vms.web.app` are listed.

---

## 4. Application-Side Activation (Post-Consent)

Once UN ICT completes Sections 2 and 3:
1. Set the target tenant in `firebase-app/public/firebase-config.js` (`window.MS_SIGNIN = { tenant: "<UN_TENANT_ID_OR_organizations>" };`).
2. Re-enable the Microsoft 365 sign-in button in `firebase-app/public/login.html` and `un-house-access.html` (and restore the official UN domain allowlist in `firestore.rules`).
3. Deploy Hosting & Rules (`firebase deploy --only hosting,firestore:rules --project unhouse-vms-abj26`).

---

## 5. Verification Checklist for UN ICT Sign-Off

- [ ] Test sign-in with an authorized `@un.org` / `@undp.org` account using MFA / Conditional Access.
- [ ] Confirm Entra ID consent prompt requests **only** basic sign-in profile (`openid`, `profile`, `email`).
- [ ] Confirm new staff account receives least-privilege `role: "host"` (can only see their own visitors).
- [ ] Confirm disabling the test account in Entra ID or setting `accessBlocks/{uid}.active = true` immediately blocks Firestore reads/writes.
