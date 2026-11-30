import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-app-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
const files = path.join(os.tmpdir(), `sap-app-files-${process.pid}`);
process.env.UPLOAD_DIR = files;
/** the files an application points at really exist (approval is blocked when one does not) */
const keep = <T extends Record<string, unknown>>(input: T): T => {
  fs.mkdirSync(files, { recursive: true });
  for (const k of ["documents", "registrationDocs"]) for (const u of (Array.isArray(input[k]) ? input[k] : []) as string[]) fs.writeFileSync(path.join(files, u.slice("/api/uploads/".length)), "x");
  return input;
};

const store = await import("@/lib/store");
const auth = await import("@/lib/auth");
const svc = await import("@/lib/services");
const apps = await import("@/lib/applications");
const admin = await import("@/lib/admin");
const fields = await import("@/lib/application-fields");
const { buildSeed } = await import("@/lib/seed");
const { resetRateLimits } = await import("@/lib/ratelimit");
import type { Profile } from "@/lib/types";

const P = (id: string) => store.read().profiles.find((p) => p.id === id)! as Profile;
const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const ADMIN = () => store.read().profiles.find((p) => p.role === "admin")!;
const inFuture = () => new Date(Date.now() + 400 * 86_400_000).toISOString().slice(0, 10);

const vendorDetails = (over: Record<string, unknown> = {}) => ({ businessType: "bakery", yearsOperating: 6, outletCount: 2, staffCount: 14, dailyCustomers: 220, monthlySales: "5to20", fssaiType: "state", fssaiExpiry: inFuture(), surplusKind: "bread and cakes at closing", surplusPerDay: 25, declaration: true, ...over });
const vendorInput = (ownerId: string, over: Record<string, unknown> = {}) => keep({
  businessName: "Hot Crust", contactName: "Sara", phone: "+91 90000 55555", email: "sara@example.com", address: "12 Church St, Bengaluru", neighbourhood: "Indiranagar",
  lat: 12.97, lng: 77.64, fssaiNumber: "12345678901234", operatingHours: "08:00-21:00", payoutUpi: "sara@okbank", documents: [`/api/uploads/${ownerId}-licence.jpg`], payAtPickup: true,
  details: vendorDetails(), ...over,
});
const ngoDetails = (over: Record<string, unknown> = {}) => ({ orgType: "trust", yearEstablished: 2014, beneficiaries: "120 children at a shelter home", peopleServedPerDay: 120, headName: "Fr. Thomas", headPhone: "+91 98450 12345", volunteers: 12, hasVehicle: true, hasColdStorage: false, declaration: true, ...over });
const ngoInput = (ownerId: string, over: Record<string, unknown> = {}) => keep({
  orgName: "Hope Home", contactPerson: "Joy", phone: "+91 90000 66666", address: "5 Lake Rd, Bengaluru", neighbourhood: "Jayanagar", lat: 12.93, lng: 77.58,
  serviceAreaKm: 8, capacityMeals: 60, handlingArrangements: "Insulated boxes, van pickup, served the same evening.", registrationNumber: "S/2014/123",
  registrationDocs: [`/api/uploads/${ownerId}-reg.pdf`], details: ngoDetails(), ...over,
} as unknown as Parameters<typeof svc.submitNgoApplication>[1]);

async function newVendor() { const r = await auth.registerApplicantAccount({ name: "Sara Khan", phone: "+91 90000 55555", role: "vendor" }); return r.profile; }
async function newNgo() { const r = await auth.registerApplicantAccount({ name: "Joy Mathew", phone: "+91 90000 66666", role: "ngo" }); return r.profile; }

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  resetRateLimits();
  await store.resetStore(buildSeed(Date.now()));
});

describe("a document that can no longer be opened", () => {
  it("is a problem: approval needs a written reason", async () => {
    const me = await newVendor();
    const v = await svc.submitVendorApplication(me, vendorInput(me.id));
    for (const f of fs.readdirSync(files)) fs.rmSync(path.join(files, f));
    const queued = (await admin.approvalsQueue()).find((a) => a.id === v.id)!;
    expect(queued.missing).toHaveLength(1);
    expect(queued.check.checks.find((c) => c.id === "docsMissing")).toMatchObject({ level: "bad", vars: { n: 1 } });
    expect(await code(admin.decideApproval(ADMIN(), `vendor:${v.id}`, "Approved"))).toBe("approval_blocked");
    await admin.decideApproval(ADMIN(), `vendor:${v.id}`, "Approved", "Saw the licence on paper.", true);
    expect(store.read().vendors.find((x) => x.id === v.id)!.status).toBe("Approved");
  });
});

describe("the area is chosen, never assumed", () => {
  it("refuses a registration with no area or an area the app does not serve", async () => {
    const v = await newVendor(), n = await newNgo();
    for (const neighbourhood of ["", "Atlantis", undefined]) {
      expect(await code(svc.submitVendorApplication(v, vendorInput(v.id, { neighbourhood }) as never))).toBe("area_required");
      expect(await code(svc.submitNgoApplication(n, { ...ngoInput(n.id), neighbourhood } as never))).toBe("area_required");
    }
  });
});

describe("registration answers are checked", () => {
  it("accepts good vendor answers and keeps them", () => {
    const d = fields.cleanVendorDetails(vendorDetails({ gstin: "29abcde1234f1z5", website: "https://hotcrust.example" }), "2026-01-01");
    expect(d).toMatchObject({ businessType: "bakery", yearsOperating: 6, outletCount: 2, gstin: "29ABCDE1234F1Z5", website: "https://hotcrust.example", declaration: true });
  });
  it("refuses an expired licence, a bad GSTIN, a bad website, a bad number and a missing declaration", () => {
    const run = (o: Record<string, unknown>) => { try { fields.cleanVendorDetails(vendorDetails(o), "2026-06-01"); return "ok"; } catch (e) { return (e as { code: string }).code; } };
    expect(run({ fssaiExpiry: "2026-05-31" })).toBe("licence_expired");
    expect(run({ gstin: "nope" })).toBe("gstin_invalid");
    expect(run({ website: "ftp://x" })).toBe("website_invalid");
    expect(run({ yearsOperating: 500 })).toBe("number_range");
    expect(run({ outletCount: 0 })).toBe("number_range");
    expect(run({ businessType: "spaceship" })).toBe("field_required");
    expect(run({ surplusKind: "" })).toBe("field_required");
    expect(run({ declaration: false })).toBe("reg_declaration_required");
  });
  it("vendor size and legitimacy answers: staff, customers a day, sales band, kind of FSSAI licence, optional shop licence", () => {
    const run = (o: Record<string, unknown>) => { try { fields.cleanVendorDetails(vendorDetails(o), "2026-06-01"); return "ok"; } catch (e) { return (e as { code: string }).code; } };
    expect(fields.cleanVendorDetails(vendorDetails({ tradeLicence: "SE/2019/4411" }), "2026-01-01")).toMatchObject({ staffCount: 14, dailyCustomers: 220, monthlySales: "5to20", fssaiType: "state", tradeLicence: "SE/2019/4411" });
    expect(run({ staffCount: 0 })).toBe("number_range");
    expect(run({ staffCount: "" })).toBe("field_required");
    expect(run({ dailyCustomers: 999999 })).toBe("number_range");
    expect(run({ monthlySales: "lots" })).toBe("field_required");
    expect(run({ fssaiType: "" })).toBe("field_required");
    expect(run({ tradeLicence: "x" })).toBe("field_short");
  });
  it("NGO legitimacy answers: head of the organisation and their phone, PAN and Darpan ID formats, 12A, FCRA, people served", () => {
    const run = (o: Record<string, unknown>) => { try { fields.cleanNgoDetails(ngoDetails(o), 2026); return "ok"; } catch (e) { return (e as { code: string }).code; } };
    expect(fields.cleanNgoDetails(ngoDetails({ panNumber: "abcde1234f", darpanId: "ka/2019/0123456", has12A: true, hasFcra: true }), 2026)).toMatchObject({ headName: "Fr. Thomas", headPhone: "9845012345", panNumber: "ABCDE1234F", darpanId: "KA/2019/0123456", has12A: true, hasFcra: true, peopleServedPerDay: 120 });
    expect(run({ headName: "" })).toBe("field_required");
    expect(run({ headPhone: "12345" })).toBe("head_phone_invalid");
    expect(run({ panNumber: "12345" })).toBe("pan_invalid");
    expect(run({ darpanId: "KA-2019-1" })).toBe("darpan_invalid");
    expect(run({ peopleServedPerDay: 0 })).toBe("number_range");
  });
  it("NGO answers: type, year, who they serve, declaration", () => {
    expect(fields.cleanNgoDetails(ngoDetails(), 2026)).toMatchObject({ orgType: "trust", yearEstablished: 2014, volunteers: 12, hasVehicle: true, hasColdStorage: false });
    const run = (o: Record<string, unknown>) => { try { fields.cleanNgoDetails(ngoDetails(o), 2026); return "ok"; } catch (e) { return (e as { code: string }).code; } };
    expect(run({ yearEstablished: 2090 })).toBe("number_range");
    expect(run({ orgType: "club" })).toBe("field_required");
    expect(run({ beneficiaries: "x" })).toBe("field_short");
    expect(run({ declaration: undefined })).toBe("reg_declaration_required");
  });
});

describe("vendor registration workflow", () => {
  it("register, then apply: Pending, answers kept, every admin told, a first line in the chat", async () => {
    const me = await newVendor();
    expect(store.read().vendors.find((v) => v.ownerId === me.id)).toBeUndefined();
    const v = await svc.submitVendorApplication(me, vendorInput(me.id));
    expect(v.status).toBe("Pending");
    expect(v.needsInfo).toBe(false);
    expect(v.details).toMatchObject({ businessType: "bakery" });
    const db = store.read();
    const admins = db.profiles.filter((p) => p.role === "admin");
    expect(admins.length).toBeGreaterThan(0);
    for (const a of admins) expect(db.notifications.some((n) => n.userId === a.id && /applicationNew/.test(JSON.stringify(n))), a.id).toBe(true);
    expect(db.applicationMessages!.filter((m) => m.applicationId === v.id).map((m) => m.type)).toEqual(["submitted"]);
    expect(auth.homeFor(db, me)).toBe("/v/onboarding");
  });

  it("a registered but not verified vendor cannot list food", async () => {
    const me = await newVendor();
    await svc.submitVendorApplication(me, vendorInput(me.id));
    const outlet = store.read().outlets.find((o) => o.vendorId === store.read().vendors.find((v) => v.ownerId === me.id)!.id)!;
    expect(outlet).toBeTruthy();
    const res = await code(svc.createListing(me, { outletId: outlet.id, title: "Loaf", category: "Bakery", description: "x", originalPrice: 100, discountedPrice: 40, quantity: 3, windowStart: new Date().toISOString(), windowEnd: new Date(Date.now() + 3600_000).toISOString(), allergens: [], dietary: "veg", safetyDeclaration: true } as never));
    expect(res).not.toBe("ok");
  });

  it("the stricter checks apply: licence number, licence file, own uploads, details", async () => {
    const me = await newVendor();
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { fssaiNumber: "123" })))).toBe("fssai_invalid");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { documents: [] })))).toBe("reg_docs_required");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { documents: ["/api/uploads/u_other-licence.jpg"] })))).toBe("file_invalid");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { details: vendorDetails({ fssaiExpiry: "2020-01-01" }) })))).toBe("licence_expired");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { details: vendorDetails({ declaration: false }) })))).toBe("reg_declaration_required");
    expect(store.read().vendors.find((v) => v.ownerId === me.id)).toBeUndefined(); // nothing half-saved
  });

  it("admin asks for more, applicant answers and resubmits, admin approves", async () => {
    const me = await newVendor();
    const v = await svc.submitVendorApplication(me, vendorInput(me.id));
    const adm = ADMIN();
    await apps.requestMoreInfo(adm, "vendor", v.id, "Please upload a clearer licence photo.");
    expect(store.read().vendors.find((x) => x.id === v.id)).toMatchObject({ status: "Pending", needsInfo: true });
    expect(store.read().notifications.some((n) => n.userId === me.id && /applicationInfo/.test(JSON.stringify(n)))).toBe(true);
    expect(await code(apps.requestMoreInfo(adm, "vendor", v.id, "   "))).toBe("details_required");
    expect(await code(apps.requestMoreInfo(me, "vendor", v.id, "I am an admin"))).toBe("forbidden");

    await apps.postApplicationMessage(me, "vendor", v.id, { text: "Uploaded a new one." });
    const again = await svc.submitVendorApplication(me, vendorInput(me.id, { documents: [`/api/uploads/${me.id}-licence2.jpg`] }));
    expect(again.id).toBe(v.id);
    expect(again.needsInfo).toBe(false);
    expect(store.read().vendors.filter((x) => x.ownerId === me.id)).toHaveLength(1);
    const view = await apps.getApplicationView(me, "vendor");
    expect(view!.messages.map((m) => m.type)).toEqual(["submitted", "info_request", "message", "resubmitted"]);

    await admin.decideApproval(adm, `vendor:${v.id}`, "Approved");
    expect(store.read().vendors.find((x) => x.id === v.id)!.status).toBe("Approved");
    expect(auth.homeFor(store.read(), me)).not.toBe("/v/onboarding");
    expect((await apps.getApplicationView(me, "vendor"))!.messages.at(-1)!.type).toBe("approved");
    // once approved the application can no longer be changed
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id)))).toBe("already_approved");
  });

  it("a rejection needs a reason, closes the chat, and the applicant can apply again", async () => {
    const me = await newVendor();
    const v = await svc.submitVendorApplication(me, vendorInput(me.id));
    const adm = ADMIN();
    expect(await code(admin.decideApproval(adm, `vendor:${v.id}`, "Rejected", ""))).toBe("reason_required");
    await admin.decideApproval(adm, `vendor:${v.id}`, "Rejected", "Licence number does not match.");
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "please" }))).toBe("request_closed");
    const re = await svc.submitVendorApplication(me, vendorInput(me.id));
    expect(re.status).toBe("Pending");
    expect(re.rejectionReason).toBeUndefined();
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "thanks" }))).toBe("ok");
  });
});

describe("NGO registration workflow", () => {
  it("register, apply, ask more, resubmit, approve", async () => {
    const me = await newNgo();
    expect(auth.homeFor(store.read(), me)).toBe("/n/onboarding");
    expect(await code(svc.submitNgoApplication(me, ngoInput(me.id, { registrationNumber: "" })))).toBe("reg_number_required");
    expect(await code(svc.submitNgoApplication(me, ngoInput(me.id, { details: ngoDetails({ declaration: false }) })))).toBe("reg_declaration_required");
    const n = await svc.submitNgoApplication(me, ngoInput(me.id));
    expect(n).toMatchObject({ status: "Pending", needsInfo: false, details: { orgType: "trust", volunteers: 12 } });
    const adm = ADMIN();
    await apps.requestMoreInfo(adm, "ngo", n.id, "How do you keep cooked food cold?");
    expect(store.read().ngos.find((x) => x.id === n.id)!.needsInfo).toBe(true);
    await svc.submitNgoApplication(me, ngoInput(me.id, { handlingArrangements: "Two cold boxes and a van, served within two hours." }));
    expect(store.read().ngos.find((x) => x.id === n.id)).toMatchObject({ needsInfo: false, status: "Pending" });
    await admin.decideApproval(adm, `ngo:${n.id}`, "Approved");
    expect(store.read().ngos.find((x) => x.id === n.id)!.status).toBe("Approved");
    expect(auth.homeFor(store.read(), me)).toBe("/n");
  });
});

describe("who can see an application chat", () => {
  it("only the applicant and admins; messages and files are checked", async () => {
    const me = await newVendor();
    const v = await svc.submitVendorApplication(me, vendorInput(me.id));
    const other = P("u_vendor2"), customer = P("u_priya"), adm = ADMIN();
    expect(await code(apps.getApplicationView(other, "vendor", v.id))).toBe("not_found");
    expect(await code(apps.getApplicationView(customer, "vendor", v.id))).toBe("not_found");
    expect(await code(apps.getApplicationView(adm, "vendor", v.id))).toBe("ok");
    expect(await code(apps.postApplicationMessage(other, "vendor", v.id, { text: "hi" }))).toBe("not_found");
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "" }))).toBe("field_required");
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "x".repeat(2001) }))).toBe("field_long");
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "see", attachments: ["/api/uploads/u_ravi-x.jpg"] }))).toBe("file_invalid");
    expect(await code(apps.postApplicationMessage(me, "vendor", v.id, { text: "see", attachments: Array.from({ length: 5 }, (_, i) => `/api/uploads/${me.id}-f${i}.jpg`) }))).toBe("attachments_many");

    await apps.postApplicationMessage(me, "vendor", v.id, { text: "here it is", attachments: [`/api/uploads/${me.id}-proof.jpg`] });
    expect(await apps.canReadApplicationFile(adm, `${me.id}-proof.jpg`)).toBe(true);
    expect(await apps.canReadApplicationFile(me, `${me.id}-proof.jpg`)).toBe(true);
    expect(await apps.canReadApplicationFile(other, `${me.id}-proof.jpg`)).toBe(false);
    expect(await apps.canReadApplicationFile(customer, `${me.id}-proof.jpg`)).toBe(false);
  });

  it("the admin's message notifies the applicant; the applicant's notifies every admin", async () => {
    const me = await newNgo();
    const n = await svc.submitNgoApplication(me, ngoInput(me.id));
    const adm = ADMIN();
    const before = store.read().notifications.length;
    await apps.postApplicationMessage(adm, "ngo", n.id, { text: "Welcome, one question." });
    expect(store.read().notifications.filter((x) => x.userId === me.id && /applicationMessage/.test(JSON.stringify(x)))).toHaveLength(1);
    await apps.postApplicationMessage(me, "ngo", n.id, { text: "Sure." });
    expect(store.read().notifications.length).toBeGreaterThan(before + 1);
  });
});

describe("a request cannot skip the checks", () => {
  it("a vendor application without the registration answers is refused, and so is someone else's file", async () => {
    const me = await newVendor();
    const { details: _d, ...bare } = vendorInput(me.id); void _d;
    expect(await code(svc.submitVendorApplication(me, bare as never))).toBe("field_required");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { documents: ["/api/uploads/u_ravi-licence.jpg"] })))).toBe("file_invalid");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { logoUrl: "/api/uploads/u_ravi-logo.png" })))).toBe("file_invalid");
    expect(await code(svc.submitVendorApplication(me, vendorInput(me.id, { documents: [] })))).toBe("reg_docs_required");
    expect(store.read().vendors.find((v) => v.ownerId === me.id)).toBeUndefined();
  });
  it("an NGO application without the answers is refused, and it cannot choose its own id, owner, status or date", async () => {
    const me = await newNgo();
    const { details: _d, ...bare } = ngoInput(me.id) as unknown as Record<string, unknown>; void _d;
    expect(await code(svc.submitNgoApplication(me, bare as never))).toBe("field_required");
    expect(await code(svc.submitNgoApplication(me, ngoInput(me.id, { registrationDocs: ["/api/uploads/u_joseph-reg.pdf"] })))).toBe("file_invalid");
    const existing = store.read().ngos.find((n) => n.status === "Approved")!;
    const n = await svc.submitNgoApplication(me, ngoInput(me.id, { id: existing.id, ownerId: existing.ownerId, status: "Approved", createdAt: "2001-01-01T00:00:00.000Z", dietPreference: "Vegetarian" } as never));
    expect(n.id).not.toBe(existing.id);
    expect(n.ownerId).toBe(me.id);
    expect(n.status).toBe("Pending");
    expect(n.createdAt).not.toBe("2001-01-01T00:00:00.000Z");
    expect((n as { dietPreference?: string }).dietPreference).toBeUndefined();
    expect(store.read().ngos.filter((x) => x.id === existing.id)).toHaveLength(1);
  });
  it("a teammate can edit a listing that carries the owner's photo, but cannot swap in someone else's file", async () => {
    const db = store.read();
    const owner = P("u_ravi");
    const l = db.listings.find((x) => x.vendorId === db.vendors.find((v) => v.ownerId === owner.id)!.id && x.status === "Live")!;
    const photo = `/api/uploads/${owner.id}-photo.jpg`;
    await svc.updateListing(owner, l.id, { imageUrl: photo, safetyDeclaration: true });
    const mgr = P("u_mgr1");
    expect(await code(svc.updateListing(mgr, l.id, { imageUrl: photo, rescuePrice: l.rescuePrice, safetyDeclaration: true }))).toBe("ok");
    expect(await code(svc.updateListing(mgr, l.id, { imageUrl: "/api/uploads/u_priya-x.jpg", safetyDeclaration: true }))).toBe("image_invalid");
  });
});
