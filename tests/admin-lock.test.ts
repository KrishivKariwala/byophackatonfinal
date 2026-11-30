import { afterEach, describe, expect, it } from "vitest";
const lock = await import("@/lib/admin-lock");
const { resetRateLimits } = await import("@/lib/ratelimit");

describe("admin passcode lock", () => {
  afterEach(() => { delete process.env.ADMIN_PASSCODE; delete process.env.STORE; resetRateLimits(); });

  it("leaves the demo store open when no passcode is set", () => {
    expect(lock.adminLocked()).toBe(false);
  });

  it("is always locked on a real database, and switched off until a passcode exists", () => {
    process.env.STORE = "supabase";
    expect(lock.adminLocked()).toBe(true);
    expect(() => lock.checkAdminPasscode("anything-at-all", "a")).toThrowError(/switched off/);
    expect(lock.adminProofOk("s", "u_admin", lock.adminProof("s", "u_admin"))).toBe(false);
  });

  it("refuses a short passcode", () => {
    process.env.ADMIN_PASSCODE = "short";
    expect(() => lock.checkAdminPasscode("short", "a")).toThrowError(/switched off/);
  });

  it("asks for the passcode, refuses a wrong one, accepts the right one, and limits guessing", () => {
    process.env.ADMIN_PASSCODE = "test-passcode-123";
    expect(() => lock.checkAdminPasscode(undefined, "a")).toThrowError(/Enter the admin passcode/);
    expect(() => lock.checkAdminPasscode("wrong-one", "a")).toThrowError(/Wrong admin passcode/);
    expect(() => lock.checkAdminPasscode("test-passcode-123", "a")).not.toThrow();
    for (let i = 0; i < 4; i++) expect(() => lock.checkAdminPasscode("wrong-one", "a")).toThrowError(/Wrong/);
    expect(() => lock.checkAdminPasscode("test-passcode-123", "a")).toThrowError(/Too many/);
  });

  it("changing the passcode ends older admin sessions", () => {
    process.env.ADMIN_PASSCODE = "test-passcode-123";
    const proof = lock.adminProof("secret", "u_admin");
    expect(lock.adminProofOk("secret", "u_admin", proof)).toBe(true);
    expect(lock.adminProofOk("secret", "u_other", proof)).toBe(false);
    expect(lock.adminProofOk("secret", "u_admin", undefined)).toBe(false);
    process.env.ADMIN_PASSCODE = "another-passcode-456";
    expect(lock.adminProofOk("secret", "u_admin", proof)).toBe(false);
  });
});
