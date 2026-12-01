import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-rr-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;

const store = await import("@/lib/store");
const rr = await import("@/lib/restaurant-requests");
const { buildSeed } = await import("@/lib/seed");
const { resetRateLimits } = await import("@/lib/ratelimit");
import type { Profile } from "@/lib/types";
import type { RequestInput } from "@/lib/restaurant-requests";

const P = (id: string) => store.read().profiles.find((p) => p.id === id)! as Profile;
const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const file = (owner: string, n: number) => `/api/uploads/${owner}-file${n}.jpg`;

function input(ownerId = "u_ravi", over: Partial<RequestInput> = {}): RequestInput {
  return {
    restaurantName: "Dosa Camp", tagline: "crisp dosas, all day", cuisine: "South Indian",
    branch: { name: "Indiranagar", address: "100 Feet Road, Indiranagar, Bengaluru", neighbourhood: "Indiranagar", hours: "08:00-22:00" },
    contact: { name: "Meera", phone: "+91 98765 43210", email: "meera@example.com", bestTime: "after 4 pm" },
    theme: { styles: ["cosy", "rustic"], colors: ["#7a1f1f", "#f3e3c3"], fontFeel: "serif", room: "hall", mood: "warm brass lamps and copper pans", links: ["https://example.com/inspo"] },
    photos: [file(ownerId, 1), file(ownerId, 2), file(ownerId, 3)],
    menu: [{ name: "Masala dosa", price: 120, veg: true, description: "with sambar" }, { name: "Ghee roast", price: 150, veg: true }, { name: "Chicken 65", price: 220, veg: false }],
    licence: { fssaiNumber: "12345678901234", fssaiExpiry: "2031-03-31" }, documents: [file(ownerId, 9)], declared: true,
    ...over,
  };
}

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  resetRateLimits();
  await store.resetStore(buildSeed(Date.now()));
});

describe("restaurant requests: submitting", () => {
  it("photos and the menu are optional extras; a failed check needs a written reason to approve", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input("u_ravi", { photos: [], menu: [], licence: { fssaiNumber: "12345678901234", fssaiExpiry: "2020-01-01" } }));
    expect(r).toMatchObject({ status: "Submitted", photos: [], menu: [], declared: true });
    const { restaurantChecks } = await import("@/lib/restaurant-request-checks");
    expect(restaurantChecks(store.read(), r, Date.now()).checks.find((c) => c.id === "licence")?.level).toBe("bad");
    expect(await code(rr.decideRestaurantRequest(P("u_admin"), r.id, "approve"))).toBe("rr_approve_reason");
    expect((await rr.decideRestaurantRequest(P("u_admin"), r.id, "approve", "Renewal seen in person.")).request.status).toBe("Approved");
  });
  it("goes to the admins as Submitted, creates NO outlet, and tells every admin", async () => {
    const outlets = store.read().outlets.length;
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    expect(r).toMatchObject({ status: "Submitted", revision: 1, restaurantName: "Dosa Camp" });
    expect(r.ref).toMatch(/^RR-\d+$/);
    expect(store.read().outlets).toHaveLength(outlets);                                   // nothing is listed yet
    const admins = store.read().profiles.filter((p) => p.role === "admin");
    for (const a of admins) expect(store.read().notifications.some((n) => n.userId === a.id && n.type === "restaurant_request" && n.key === "restaurantRequestNew")).toBe(true);
    const view = await rr.getRequestView(P("u_admin"), r.id);
    expect(view.messages.map((m) => m.kind)).toEqual(["submitted"]);
  });
  it("is checked field by field", async () => {
    const v = P("u_ravi"), bad = (o: Partial<RequestInput>) => code(rr.submitRestaurantRequest(v, input("u_ravi", o)));
    expect(await bad({ restaurantName: "" })).toBe("field_required");
    expect(await bad({ restaurantName: "A · B" })).toBe("field_invalid");
    expect(await bad({ branch: { ...input().branch, neighbourhood: "Mars" } })).toBe("field_required");
    expect(await bad({ contact: { ...input().contact, phone: "123" } })).toBe("phone_invalid");
    expect(await bad({ contact: { ...input().contact, email: "nope" } })).toBe("email_invalid");
    expect(await bad({ licence: { fssaiNumber: "123" } })).toBe("fssai_invalid");
    expect(await bad({ licence: { fssaiNumber: "12345678901234", gstin: "short" } })).toBe("gstin_invalid");
    expect(await bad({ documents: [] })).toBe("licence_file");
    expect(await bad({ documents: [file("u_priya", 9)] })).toBe("file_invalid");
    expect(await bad({ declared: false })).toBe("declare_required");
    expect(await bad({ photos: [file("u_ravi", 1), file("u_ravi", 2), file("u_priya", 3)] })).toBe("file_invalid");   // someone else's file
    expect(await bad({ menu: [...input().menu.slice(0, 2), { name: "Free", price: 0, veg: true }] })).toBe("rr_price_invalid");
    expect(await bad({ theme: { styles: ["neon"] } })).toBe("styles_invalid");
    expect(await bad({ theme: { room: "moon" } })).toBe("theme_invalid");
    expect(await bad({ theme: { colors: ["red"] } })).toBe("colors_invalid");
    expect(await bad({ theme: { links: ["javascript:alert(1)"] } })).toBe("links_invalid");
  });
  it("only a vendor can ask, and the same restaurant cannot be asked for twice", async () => {
    expect(await code(rr.submitRestaurantRequest(P("u_priya"), input("u_priya")))).toBe("forbidden");
    await rr.submitRestaurantRequest(P("u_ravi"), input());
    expect(await code(rr.submitRestaurantRequest(P("u_ravi"), input()))).toBe("restaurant_exists");
    expect(await code(rr.submitRestaurantRequest(P("u_ravi"), input("u_ravi", { restaurantName: "dosa camp" })))).toBe("restaurant_exists");
  });
  it("is visible to its own account and the admins only", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    expect((await rr.getRequestView(P("u_ravi"), r.id)).request.id).toBe(r.id);
    expect(await code(rr.getRequestView(P("u_vendor2"), r.id))).toBe("not_found");
    expect(await code(rr.getRequestView(P("u_priya"), r.id))).toBe("not_found");
    expect((await rr.listRequests(P("u_vendor2"))).length).toBe(0);
    expect((await rr.listRequests(P("u_admin"))).length).toBe(1);
  });
});

describe("restaurant requests: the admin's three answers and the chat", () => {
  it("'Needs info' needs a message, reopens editing for the vendor, and the resubmission goes back to the admin", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    expect(await code(rr.decideRestaurantRequest(P("u_ravi"), r.id, "needs_info", "x"))).toBe("forbidden");   // a vendor cannot decide
    expect(await code(rr.decideRestaurantRequest(P("u_admin"), r.id, "needs_info", ""))).toBe("details_required");
    await rr.decideRestaurantRequest(P("u_admin"), r.id, "needs_info", "Please send a photo of the shopfront and your FSSAI number.");
    expect((await rr.getRequestView(P("u_ravi"), r.id)).request.status).toBe("Needs info");
    expect(store.read().notifications.some((n) => n.userId === "u_ravi" && n.key === "restaurantRequestInfo")).toBe(true);
    // chat both ways while it is open
    await rr.postRequestMessage(P("u_ravi"), r.id, { text: "Sending them now.", attachments: [file("u_ravi", 9)] });
    await rr.postRequestMessage(P("u_admin"), r.id, { text: "Thanks!" });
    expect(await code(rr.postRequestMessage(P("u_ravi"), r.id, { text: "" }))).toBe("field_required");
    expect(await code(rr.postRequestMessage(P("u_ravi"), r.id, { text: "hi", attachments: [file("u_admin", 1)] }))).toBe("file_invalid");
    expect(await code(rr.postRequestMessage(P("u_vendor2"), r.id, { text: "hello" }))).toBe("not_found");
    // the vendor edits and resubmits
    const again = await rr.resubmitRestaurantRequest(P("u_ravi"), r.id, input("u_ravi", { tagline: "now with a shopfront photo" }), "Done.");
    expect(again).toMatchObject({ status: "Submitted", revision: 2, tagline: "now with a shopfront photo" });
    expect(await code(rr.resubmitRestaurantRequest(P("u_ravi"), r.id, input()))).toBe("request_locked");      // locked again until the admin answers
    const kinds = (await rr.getRequestView(P("u_admin"), r.id)).messages.map((m) => m.kind);
    expect(kinds).toEqual(["submitted", "info_request", "message", "message", "resubmitted"]);
  });
  it("approving creates the restaurant's first outlet, and only then does it exist", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    const before = store.read().outlets.filter((o) => o.vendorId === r.vendorId).length;
    const { outlet } = await rr.decideRestaurantRequest(P("u_admin"), r.id, "approve", "Welcome aboard.");
    expect(outlet).toMatchObject({ vendorId: r.vendorId, name: "Dosa Camp · Indiranagar", neighbourhood: "Indiranagar", address: "100 Feet Road, Indiranagar, Bengaluru", hours: "08:00-22:00" });
    expect(store.read().outlets.filter((o) => o.vendorId === r.vendorId)).toHaveLength(before + 1);
    const v = (await rr.getRequestView(P("u_ravi"), r.id)).request;
    expect(v).toMatchObject({ status: "Approved", outletId: outlet!.id, decidedBy: "u_admin" });
    expect(store.read().notifications.some((n) => n.userId === "u_ravi" && n.key === "restaurantRequestApproved")).toBe(true);
    expect(await code(rr.decideRestaurantRequest(P("u_admin"), r.id, "approve"))).toBe("request_closed");       // once only
    expect(await code(rr.withdrawRestaurantRequest(P("u_ravi"), r.id))).toBe("request_closed");
    expect((await rr.postRequestMessage(P("u_admin"), r.id, { text: "See you at the opening." })).kind).toBe("message");   // chat stays open after approval
  });
  it("rejecting needs a reason, creates nothing and closes the chat", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    const outlets = store.read().outlets.length;
    expect(await code(rr.decideRestaurantRequest(P("u_admin"), r.id, "reject", ""))).toBe("rr_reason_required");
    await rr.decideRestaurantRequest(P("u_admin"), r.id, "reject", "We could not verify the address.");
    expect(store.read().outlets).toHaveLength(outlets);
    expect((await rr.getRequestView(P("u_ravi"), r.id)).request).toMatchObject({ status: "Rejected", decisionNote: "We could not verify the address." });
    expect(await code(rr.postRequestMessage(P("u_ravi"), r.id, { text: "please reconsider" }))).toBe("request_closed");
    expect(await code(rr.resubmitRestaurantRequest(P("u_ravi"), r.id, input()))).toBe("request_locked");
  });
  it("the vendor can withdraw while it is waiting", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    await rr.withdrawRestaurantRequest(P("u_ravi"), r.id);
    expect((await rr.getRequestView(P("u_ravi"), r.id)).request.status).toBe("Withdrawn");
    expect(await code(rr.decideRestaurantRequest(P("u_admin"), r.id, "approve"))).toBe("request_closed");
    await rr.submitRestaurantRequest(P("u_ravi"), input());                                                      // the name is free again
  });
  it("private files of a request open for the account and the admins, not for others", async () => {
    const r = await rr.submitRestaurantRequest(P("u_ravi"), input());
    await rr.postRequestMessage(P("u_admin"), r.id, { text: "checklist", attachments: [file("u_admin", 5)] });
    expect(await rr.canReadRequestFile(P("u_ravi"), "u_admin-file5.jpg")).toBe(true);                          // the vendor can open the admin's attachment
    expect(await rr.canReadRequestFile(P("u_ravi"), "u_ravi-file1.jpg")).toBe(true);
    expect(await rr.canReadRequestFile(P("u_vendor2"), "u_ravi-file1.jpg")).toBe(false);
    expect(await rr.canReadRequestFile(P("u_priya"), "u_ravi-file1.jpg")).toBe(false);
    expect(await rr.canReadRequestFile(P("u_ravi"), "u_ravi-unknown.jpg")).toBe(false);
  });
});
