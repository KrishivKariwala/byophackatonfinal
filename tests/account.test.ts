import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = path.join(os.tmpdir(), `sap-account-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
const store = await import("@/lib/store");
const svc = await import("@/lib/services");
const auth = await import("@/lib/auth");
const account = await import("@/lib/account");
const signin = await import("@/lib/signin");
const { resetAttempts } = await import("@/lib/credentials");
const { buildSeed } = await import("@/lib/seed");

const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const P = (id: string) => store.read().profiles.find((p) => p.id === id)!;
const NEW = "+91 97111 22233", PASS = "River-stone-81";
const customer = async (phone = NEW) => (await signin.registerWithPassword({ name: "Nina Rao", phone, password: PASS, role: "customer", who: "t" })).profile;

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  resetAttempts();
  await store.resetStore(buildSeed(Date.now()));
});

describe("my account", () => {
  it("shared demo accounts and the admin cannot be changed or closed", async () => {
    for (const id of ["u_priya", "u_ravi", "u_joseph"]) {
      expect(await code(account.renameAccount(P(id), "Someone"))).toBe("shared_demo");
      expect(await code(account.closeAccount(P(id), "DELETE", PASS))).toBe("shared_demo");
      expect(await code(account.changePhone(P(id), "+91 97000 12121", PASS))).toBe("shared_demo");
      expect(await code(account.changePassword(P(id), PASS, "Another-pass-77"))).toBe("shared_demo");
    }
    expect(await code(account.closeAccount(P("u_admin"), "DELETE", PASS))).toBe("forbidden");
    expect(await code(account.closeAccount(null, "DELETE", PASS))).toBe("unauthenticated");
  });

  it("renames, and changes the number only with the password and only to a free number", async () => {
    const me = await customer();
    await account.renameAccount(me, "  Nina R  ");
    expect(P(me.id).name).toBe("Nina R");
    expect(await code(account.renameAccount(me, "N"))).toBe("name_required");
    expect(await code(account.changePhone(P(me.id), NEW, PASS))).toBe("phone_same");
    expect(await code(account.changePhone(P(me.id), P("u_priya").phone!, PASS))).toBe("phone_taken");
    expect(await code(account.changePhone(P(me.id), "123", PASS))).toBe("phone_invalid");
    expect(await code(account.changePhone(P(me.id), "+91 97111 44455", "wrong-password"))).toBe("password_wrong");
    expect(P(me.id).phone).toBe(NEW);
    await account.changePhone(P(me.id), "+91 97111 44455", PASS);
    expect(P(me.id).phone).toBe("+919711144455");
    expect(await auth.findAccount({ role: "customer", phone: "9711144455" })).toMatchObject({ id: me.id });
    expect(await auth.findAccount({ role: "customer", phone: NEW })).toBeNull();
  });

  it("changes the password only with the current one; the old one stops working", async () => {
    const me = await customer();
    const login = (password: string) => code(signin.signInWithPassword({ phone: NEW, password, role: "customer", who: "t" }));
    expect(await code(account.changePassword(P(me.id), "wrong-password", "Another-pass-77"))).toBe("password_wrong");
    expect(await code(account.changePassword(P(me.id), PASS, "short"))).toBe("password_short");
    await account.changePassword(P(me.id), PASS, "Another-pass-77");
    expect(await login(PASS)).toBe("wrong_credentials");
    expect(await login("Another-pass-77")).toBe("ok");
  });

  it("closing needs the confirmation word, removes the person and frees the number", async () => {
    const me = await customer();
    await store.transaction((tx) => { tx.db.follows.push({ id: "f_x", customerId: me.id, vendorId: "v_1", createdAt: new Date(tx.now).toISOString() }); });
    expect(await code(account.closeAccount(me, "yes", PASS))).toBe("confirm_word");
    expect(await code(account.closeAccount(me, "DELETE", "wrong-password"))).toBe("password_wrong");
    await account.closeAccount(me, "DELETE", PASS);
    const p = P(me.id);
    expect(p.name).toBe(account.CLOSED_NAME);
    expect(p.deletedAt).toBeTruthy();
    expect([p.phone, p.email, p.googleSub]).toEqual([undefined, undefined, undefined]);
    expect(store.read().follows.some((f) => f.customerId === me.id)).toBe(false);
    expect(await auth.findAccount({ role: "customer", phone: NEW })).toBeNull();
    expect((await customer()).id).not.toBe(me.id); // the number can be used for a fresh account
  });

  it("is refused while an order is open", async () => {
    const me = await customer();
    const listing = store.read().listings.find((l) => l.status === "Live" && l.qtyAvailable > 0 && Date.parse(l.windowEnd) > Date.now())!;
    await svc.reserve(me, { listingId: listing.id, qty: 1, method: "online" });
    expect(account.closeBlockers(store.read(), me, Date.now())).toEqual(["orders"]);
    expect(await code(account.closeAccount(me, "DELETE", PASS))).toBe("account_busy");
    expect(P(me.id).deletedAt).toBeUndefined();
  });

  it("a restaurant owner must finish live listings and handovers first, then the business leaves the app", async () => {
    // hand a demo restaurant to a real (not shared) account
    await store.transaction((tx) => { const v = tx.db.vendors.find((x) => x.id === "v_1")!; const o = tx.db.profiles.find((p) => p.id === v.ownerId)!; tx.db.profiles.push({ id: "u_own", name: "Owner", phone: "+91 97222 33344", role: "vendor", createdAt: o.createdAt, demo: false }); v.ownerId = "u_own"; tx.db.memberships = tx.db.memberships.filter((m) => !(m.vendorId === v.id && m.role === "owner")); tx.db.memberships.push({ id: "m_own", userId: "u_own", vendorId: v.id, role: "owner", createdAt: o.createdAt }); });
    const { setCredential } = await import("@/lib/credentials"); const { hashPassword } = await import("@/lib/passwords");
    await setCredential("u_own", await hashPassword(PASS));
    expect(await code(account.closeAccount(P("u_own"), "DELETE", PASS))).toBe("account_busy");
    await store.transaction((tx) => {
      for (const l of tx.db.listings) if (l.vendorId === "v_1") l.status = "Cancelled";
      for (const r of tx.db.reservations) if (r.vendorId === "v_1" && (r.status === "Reserved" || r.status === "Ready")) r.status = "Cancelled";
      for (const b of tx.db.donationBatches) if (b.vendorId === "v_1" && b.status === "Claimed") b.status = "Collected";
    });
    await account.closeAccount(P("u_own"), "DELETE", PASS);
    const v = store.read().vendors.find((x) => x.id === "v_1")!;
    expect(v).toMatchObject({ status: "Rejected", phone: "", email: "", payoutUpi: "", documents: [] });
    expect(store.read().memberships.filter((m) => m.vendorId === "v_1" && !m.revokedAt)).toEqual([]);
  });
});
