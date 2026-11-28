import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { RuleError } from "./rules";

const DIR = () => path.resolve(process.env.UPLOAD_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), "sap-uploads") : "./data/uploads"));
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

/** Stores an uploaded image/PDF under data/uploads and returns its private URL. Type is taken from the bytes' declared MIME and size is capped. */
export async function saveUpload(userId: string, file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new RuleError("file_type", "Upload a JPG, PNG, WebP or PDF file.");
  if (file.size > MAX_UPLOAD_BYTES) throw new RuleError("file_too_large", "Files must be under 3 MB.");
  fs.mkdirSync(DIR(), { recursive: true });
  const name = `${userId}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(DIR(), name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

/** Whether this file is the picture of a listing: those are shown to customers, so anyone may open them. */
export async function isListingPhoto(name: string): Promise<boolean> {
  const { readDb } = await import("./store");
  const url = `/api/uploads/${name}`;
  return (await readDb()).listings.some((l) => l.imageUrl === url);
}

export function readUpload(name: string): { data: Buffer; type: string } | null {
  if (!/^[\w.-]+$/.test(name) || name.includes("..")) return null;
  const p = path.join(DIR(), name);
  if (!fs.existsSync(p)) return null;
  const ext = name.split(".").pop()!;
  const type = Object.entries(TYPES).find(([, e]) => e === ext)?.[0] ?? "application/octet-stream";
  return { data: fs.readFileSync(p), type };
}
