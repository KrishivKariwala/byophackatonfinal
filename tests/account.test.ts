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
const { buildSeed } = await import("@/lib/seed");
const { resetRateLimits } = await import("@/lib/ratelimit");

const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const P = (id: string) => store.read().profiles.find((p) => p.id === id)!;
const NEW = "+91 97111 22233";
const customer = async (phone = NEW) => (await auth.registerAccount({ name: "Nina Rao", phone, role: "customer" })).profile;

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  resetRateLimits();
  await store.resetStore(buildSeed(Date.now()));
});

describe("my account", () => {
  it("shared demo accounts and the admin cannot be changed or closed", async () => {
    for (const id of ["u_priya", "u_ravi", "u_joseph"]) {
      expect(await code(account.renameAccount(P(id), "Someone"))).toBe("shared_demo");
      expect(await code(account.closeAccount(P(id), "DELETE"))).toBe("shared_demo");
      expect(await code(account.startPhoneChange(P(id), "+91 97000 12121"))).toBe("shared_demo");
    }
    expect(await code(account.closeAccount(P("u_admin"), "DELETE"))).toBe("forbidden");
    expect(await code(account.closeAccount(null, "DELETE"))).toBe("unauthenticated");
  });

  it("renames, and changes the number only with the code and only to a free number", async () => {
    const me = await customer();
    await account.renameAccount(me, "  Nina R  ");
    expect(P(me.id).name).toBe("Nina R");
    expect(await code(account.renameAccount(me, "N"))).toBe("name_required");
    expect(await code(account.startPhoneChange(P(me.id), NEW))).toBe("phone_same");
    expect(await code(account.startPhoneChange(P(me.id), P("u_priya").phone!))).toBe("phone_taken");
    expect(await code(account.startPhoneChange(P(me.id), "123"))).toBe("phone_invalid");
    expect(await code(account.finishPhoneChange(P(me.id), "+91 97111 44455", "000000"))).toBe("otp_wrong");
    expect(P(me.id).phone).toBe(NEW);
    await account.finishPhoneChange(P(me.id), "+91 97111 44455", "123456");
    expect(P(me.id).phone).toBe("+919711144455");
    expect(await auth.findAccount({ role: "customer", phone: "9711144455" })).toMatchObject({ id: me.id });
    expect(await auth.findAccount({ role: "customer", phone: NEW })).toBeNull();
  });

  it("closing needs the confirmation word, removes the person and frees the number", async () => {
    const me = await customer();
    await store.transaction((tx) => { tx.db.follows.push({ id: "f_x", customerId: me.id, vendorId: "v_1", createdAt: new Date(tx.now).toISOString() }); });
    expect(await code(account.closeAccount(me, "yes"))).toBe("confirm_word");
    await account.closeAccount(me, "DELETE");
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
    expect(await code(account.closeAccount(me, "DELETE"))).toBe("account_busy");
    expect(P(me.id).deletedAt).toBeUndefined();
  });

  it("a restaurant owner must finish live listings and handovers first, then the business leaves the app", async () => {
    // hand a demo restaurant to a real (not shared) account
    await store.transaction((tx) => { const v = tx.db.vendors.find((x) => x.id === "v_1")!; const o = tx.db.profiles.find((p) => p.id === v.ownerId)!; tx.db.profiles.push({ id: "u_own", name: "Owner", phone: "+91 97222 33344", role: "vendor", createdAt: o.createdAt, demo: false }); v.ownerId = "u_own"; tx.db.memberships = tx.db.memberships.filter((m) => !(m.vendorId === v.id && m.role === "owner")); tx.db.memberships.push({ id: "m_own", userId: "u_own", vendorId: v.id, role: "owner", createdAt: o.createdAt }); });
    expect(await code(account.closeAccount(P("u_own"), "DELETE"))).toBe("account_busy");
    await store.transaction((tx) => {
      for (const l of tx.db.listings) if (l.vendorId === "v_1") l.status = "Cancelled";
      for (const r of tx.db.reservations) if (r.vendorId === "v_1" && (r.status === "Reserved" || r.status === "Ready")) r.status = "Cancelled";
      for (const b of tx.db.donationBatches) if (b.vendorId === "v_1" && b.status === "Claimed") b.status = "Collected";
    });
    await account.closeAccount(P("u_own"), "DELETE");
    const v = store.read().vendors.find((x) => x.id === "v_1")!;
    expect(v).toMatchObject({ status: "Rejected", phone: "", email: "", payoutUpi: "", documents: [] });
    expect(store.read().memberships.filter((m) => m.vendorId === "v_1" && !m.revokedAt)).toEqual([]);
  });
});
