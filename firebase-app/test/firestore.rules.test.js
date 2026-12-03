/**
 * UN House Abuja VMS — Automated Cloud Firestore Security Rules Test Suite
 *
 * Run against the local Firebase Firestore Emulator:
 *   cd firebase-app
 *   npm i -D @firebase/rules-unit-testing firebase
 *   npx firebase-tools emulators:exec --only firestore "node --test test/firestore.rules.test.js"
 *
 * Proves server-side enforcement of:
 *   1. Unauthenticated deny-by-default across staff, visitors, watchlist, audit, accessLogs, accessBlocks
 *   2. Host tenant isolation (hosts only read own/hosted visitors)
 *   3. Dual-control separation of duties (cannot approve own request)
 *   4. Watchlist admission lock (gate cannot admit watchFlag == true)
 *   5. Server-enforced account blocking (accessBlocks/{uid}.active == true blocks staff access)
 *   6. Anti-spoofing on /accessLogs and anti-enumeration on /accessBlocks
 *   7. Tamper-proof /audit immutability and visitor record delete protection
 */

const fs = require("fs");
const path = require("path");
const { describe, it, before, after, beforeEach } = require("node:test");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");

const PROJECT_ID = "unhouse-vms-rules-test";
const RULES_PATH = path.join(__dirname, "..", "firestore.rules");

let testEnv;

function staffCtx(uid, email) {
  return testEnv.authenticatedContext(uid, {
    email,
    email_verified: true,
  });
}

describe("UNVMS Cloud Firestore Security Rules", () => {
  before(async () => {
    const rules = fs.readFileSync(RULES_PATH, "utf8");
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules },
    });
  });

  after(async () => {
    if (testEnv) await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await db.doc("staff/dev-admin").set({
        uid: "dev-admin",
        email: "skillschule@gmail.com",
        name: "Admin Reviewer",
        role: "sec_admin",
        active: true,
      });
      await db.doc("staff/dev-host").set({
        uid: "dev-host",
        email: "skillschule@gmail.com",
        name: "Host Reviewer",
        role: "host",
        active: true,
      });
      await db.doc("staff/dev-gate").set({
        uid: "dev-gate",
        email: "skillschule@gmail.com",
        name: "Gate Officer",
        role: "gate",
        active: true,
      });
      await db.doc("visitors/v-own").set({
        ref: "UNH-261203-OWN1",
        name: "Guest One",
        type: "visitor",
        status: "pending",
        requestedByUid: "dev-admin",
        requestedBy: "Admin Reviewer",
        hostEmail: "skillschule@gmail.com",
        log: [{ t: Date.now() - 1000, a: "Registered", by: "Admin Reviewer", byUid: "dev-admin", role: "sec_admin" }],
      });
      await db.doc("visitors/v-other").set({
        ref: "UNH-261203-OTH2",
        name: "Other Host Guest",
        type: "visitor",
        status: "approved",
        requestedByUid: "other-host-uid",
        requestedBy: "Other Host",
        hostEmail: "other@un.org",
        watchFlag: true,
        log: [{ t: Date.now() - 1000, a: "Approved", by: "FSM", byUid: "fsm-uid", role: "sec_admin" }],
      });
      await db.doc("audit/a-1").set({ action: "created", visitorId: "v-own" });
      await db.doc("accessBlocks/other-uid").set({ active: true, uid: "other-uid", reason: "Test block" });
    });
  });

  it("denies unauthenticated reads on protected collections", async () => {
    const anon = testEnv.unauthenticatedContext().firestore();
    await assertFails(anon.doc("visitors/v-own").get());
    await assertFails(anon.doc("staff/dev-admin").get());
    await assertFails(anon.doc("audit/a-1").get());
    await assertFails(anon.collection("accessBlocks").get());
    await assertFails(anon.collection("accessLogs").get());
  });

  it("enforces host tenant isolation on visitors", async () => {
    const hostDb = staffCtx("dev-host", "skillschule@gmail.com").firestore();
    await assertSucceeds(hostDb.doc("visitors/v-own").get());
    await assertFails(hostDb.doc("visitors/v-other").get());
  });

  it("prevents self-approval (dual-control separation of duties)", async () => {
    const adminDb = staffCtx("dev-admin", "skillschule@gmail.com").firestore();
    const snap = await adminDb.doc("visitors/v-own").get();
    const prevLog = snap.data().log;
    await assertFails(
      adminDb.doc("visitors/v-own").update({
        status: "approved",
        decidedByUid: "dev-admin",
        log: prevLog.concat([{ t: Date.now(), a: "Self-approved", by: "Admin Reviewer", byUid: "dev-admin", role: "sec_admin" }]),
      })
    );
  });

  it("blocks gate station from admitting watchlist-flagged visitors", async () => {
    const gateDb = staffCtx("dev-gate", "skillschule@gmail.com").firestore();
    const snap = await gateDb.doc("visitors/v-other").get();
    const prevLog = snap.data().log;
    await assertFails(
      gateDb.doc("visitors/v-other").update({
        status: "arrived",
        log: prevLog.concat([{ t: Date.now(), a: "Admitted", by: "Gate Officer", byUid: "dev-gate", role: "gate" }]),
      })
    );
  });

  it("enforces /accessBlocks/{uid} lockout server-side inside isStaff()", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc("accessBlocks/dev-gate").set({ active: true, uid: "dev-gate", reason: "Suspended" });
    });
    const gateDb = staffCtx("dev-gate", "skillschule@gmail.com").firestore();
    await assertFails(gateDb.doc("visitors/v-other").get());
  });

  it("prevents non-admins from enumerating /accessBlocks or spoofing /accessLogs", async () => {
    const gateDb = staffCtx("dev-gate", "skillschule@gmail.com").firestore();
    await assertFails(gateDb.doc("accessBlocks/other-uid").get());
    await assertSucceeds(gateDb.doc("accessBlocks/dev-gate").get());
    await assertFails(
      gateDb.doc("accessLogs/spoof-1").set({
        uid: "someone-else",
        email: "skillschule@gmail.com",
        at: Date.now(),
      })
    );
    await assertSucceeds(
      gateDb.doc("accessLogs/legit-1").set({
        uid: "dev-gate",
        email: "skillschule@gmail.com",
        at: Date.now(),
      })
    );
  });

  it("forbids client writes to /audit and deletes on real visitors", async () => {
    const adminDb = staffCtx("dev-admin", "skillschule@gmail.com").firestore();
    await assertFails(adminDb.doc("audit/fake-1").set({ action: "tampered" }));
    await assertFails(adminDb.doc("audit/a-1").delete());
    await assertFails(adminDb.doc("visitors/v-own").delete());
  });
});
