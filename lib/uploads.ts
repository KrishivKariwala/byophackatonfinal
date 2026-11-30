import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { RuleError } from "./rules";
import { pgEnabled } from "./pg/db";
import { pgDeleteUploads, pgExistingUploads, pgInsertUpload, pgReadUpload, pgUploadUsage } from "./pg/uploads";

/**
 * Uploaded images and PDFs. On the database store (the live site) they are kept in the database, so every server sees them and they stay (migration 0018).
 * On the demo store they are files in UPLOAD_DIR (data/uploads); a demo deployment on a serverless host only has a temporary folder, so there they do not last.
 * Space is limited per person and in all (UPLOAD_USER_MB, default 40; UPLOAD_TOTAL_MB, default 200), so the database cannot be filled by uploading.
 */
const DIR = () => path.resolve(process.env.UPLOAD_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), "sap-uploads") : "./data/uploads"));
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const PREFIX = "/api/uploads/";
const safe = (name: string) => /^[\w.-]+$/.test(name) && !name.includes("..");
const mb = (v: string | undefined, d: number) => { const n = Number(v); return (Number.isFinite(n) && n > 0 ? n : d) * 1024 * 1024; };

function diskUsage(userId: string) {
  let mine = 0, total = 0;
  if (fs.existsSync(DIR())) for (const f of fs.readdirSync(DIR())) { const s = fs.statSync(path.join(DIR(), f)).size; total += s; if (f.startsWith(`${userId}-`)) mine += s; }
  return { mine, total };
}

/** Stores an uploaded image/PDF and returns its private URL. Type is taken from the file's declared MIME and size is capped. */
export async function saveUpload(userId: string, file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new RuleError("file_type", "Upload a JPG, PNG, WebP or PDF file.");
  if (file.size > MAX_UPLOAD_BYTES) throw new RuleError("file_too_large", "Files must be under 3 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  const used = pgEnabled() ? await pgUploadUsage(userId) : diskUsage(userId);
  if (used.mine + data.length > mb(process.env.UPLOAD_USER_MB, 40)) throw new RuleError("upload_quota", "You have reached the space limit for your files.", 409);
  if (used.total + data.length > mb(process.env.UPLOAD_TOTAL_MB, 200)) throw new RuleError("upload_full", "File storage is full. Please tell the admin.", 507);
  const name = `${userId}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
  if (pgEnabled()) await pgInsertUpload({ name, userId, type: file.type, data });
  else { fs.mkdirSync(DIR(), { recursive: true }); fs.writeFileSync(path.join(DIR(), name), data); }
  return `${PREFIX}${name}`;
}

/** Whether this file is the picture of a listing: those are shown to customers, so anyone may open them. */
export async function isListingPhoto(name: string): Promise<boolean> {
  const { readDb } = await import("./store");
  const url = `${PREFIX}${name}`;
  return (await readDb()).listings.some((l) => l.imageUrl === url);
}

export async function readUpload(name: string): Promise<{ data: Buffer; type: string } | null> {
  if (!safe(name)) return null;
  if (pgEnabled()) return pgReadUpload(name);
  const p = path.join(DIR(), name);
  if (!fs.existsSync(p)) return null;
  const ext = name.split(".").pop()!;
  const type = Object.entries(TYPES).find(([, e]) => e === ext)?.[0] ?? "application/octet-stream";
  return { data: fs.readFileSync(p), type };
}

/** Which of these uploaded-file addresses no longer have a file behind them. Other entries (the demo records' plain file names) are never reported. */
export async function missingUploads(urls: string[]): Promise<string[]> {
  const mine = [...new Set(urls.filter((u) => u.startsWith(PREFIX)))];
  if (!mine.length) return [];
  const names = mine.map((u) => u.slice(PREFIX.length));
  const there = new Set(pgEnabled() ? await pgExistingUploads(names.filter(safe)) : names.filter((n) => safe(n) && fs.existsSync(path.join(DIR(), n))));
  return mine.filter((u) => !there.has(u.slice(PREFIX.length)));
}

export async function deleteUploads(urls: string[]): Promise<void> {
  const names = urls.filter((u) => u.startsWith(PREFIX)).map((u) => u.slice(PREFIX.length)).filter(safe);
  if (!names.length) return;
  if (pgEnabled()) return pgDeleteUploads(names);
  for (const n of names) fs.rmSync(path.join(DIR(), n), { force: true });
}
