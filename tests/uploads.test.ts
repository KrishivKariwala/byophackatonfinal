import { afterAll, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = path.join(os.tmpdir(), `sap-uploads-test-${process.pid}`);
process.env.UPLOAD_DIR = dir;
const uploads = await import("@/lib/uploads");

const file = (bytes: number, type = "image/png") => new File([new Uint8Array(bytes).fill(7)], "x", { type });
const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };

describe("uploads on the demo store", () => {
  beforeEach(() => { fs.rmSync(dir, { recursive: true, force: true }); delete process.env.UPLOAD_USER_MB; delete process.env.UPLOAD_TOTAL_MB; });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("saves under the uploader's id and reads the same bytes back", async () => {
    const url = await uploads.saveUpload("u_a", file(64, "application/pdf"));
    expect(url).toMatch(/^\/api\/uploads\/u_a-[0-9a-f]{16}\.pdf$/);
    const f = (await uploads.readUpload(url.split("/").pop()!))!;
    expect([f.type, f.data.length, f.data[0]]).toEqual(["application/pdf", 64, 7]);
    expect(await uploads.readUpload("../secret")).toBeNull();
    expect(await uploads.readUpload("u_a-none.png")).toBeNull();
  });

  it("refuses other types, big files, and more than the space limits", async () => {
    expect(await code(uploads.saveUpload("u_a", file(10, "text/html")))).toBe("file_type");
    expect(await code(uploads.saveUpload("u_a", file(uploads.MAX_UPLOAD_BYTES + 1)))).toBe("file_too_large");
    process.env.UPLOAD_USER_MB = "1";
    await uploads.saveUpload("u_a", file(900_000));
    expect(await code(uploads.saveUpload("u_a", file(900_000)))).toBe("upload_quota");
    process.env.UPLOAD_TOTAL_MB = "1";
    expect(await code(uploads.saveUpload("u_b", file(900_000)))).toBe("upload_full");
  });

  it("says which files are gone, ignores demo record names, and deletes", async () => {
    const a = await uploads.saveUpload("u_a", file(8)), b = await uploads.saveUpload("u_a", file(8));
    await uploads.deleteUploads([a, "demo-certificate.pdf"]);
    expect(await uploads.missingUploads([a, b, "demo-certificate.pdf", a])).toEqual([a]);
  });
});
