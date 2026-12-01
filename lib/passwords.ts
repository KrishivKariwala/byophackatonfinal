import "server-only";
import crypto from "node:crypto";
import { RuleError } from "./rules";
import { normalizePhone } from "./phone";

/**
 * Passwords are never stored. What is stored is scrypt(password, random salt): a deliberately slow, memory-hard function, so a stolen table cannot be
 * turned back into passwords by guessing quickly. Each password has its own salt, and the cost settings are saved with the hash so they can be raised later.
 * Format: scrypt$N$r$p$salt$hash
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
const N = 2 ** 15, R = 8, P = 3, KEY_BYTES = 32; // one of OWASP's recommended scrypt settings (about 32 MB of memory per guess)

const derive = (password: string, salt: Buffer, n: number, r: number, p: number, length: number) =>
  new Promise<Buffer>((resolve, reject) => crypto.scrypt(password.normalize("NFKC"), salt, length, { N: n, r, p, maxmem: 256 * n * r }, (e, key) => (e ? reject(e) : resolve(key))));

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await derive(password, salt, N, R, P, KEY_BYTES);
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, n, r, p, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !hash) return false;
  const want = Buffer.from(hash, "base64url");
  const got = await derive(password, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p), want.length);
  return crypto.timingSafeEqual(got, want); // takes the same time whichever character is wrong
}

/** Used when there is no account for a number, so "no such account" takes as long as "wrong password". */
let dummy: Promise<string> | undefined;
export const dummyHash = () => (dummy ??= hashPassword(crypto.randomBytes(18).toString("hex")));

const TOO_COMMON = new Set(["password", "password1", "password123", "12345678", "123456789", "1234567890", "qwerty123", "qwertyuiop", "11111111", "00000000", "iloveyou", "abcd1234", "admin123", "welcome1", "saveaplate"]);

/** Refuses a password that is too short, too long, a famous one, or the person's own mobile number. */
export function checkNewPassword(raw: unknown, phone?: string): string {
  const password = typeof raw === "string" ? raw : "";
  if (password.length < PASSWORD_MIN) throw new RuleError("password_short", `Use a password of at least ${PASSWORD_MIN} characters.`, 400, { min: PASSWORD_MIN });
  if (password.length > PASSWORD_MAX) throw new RuleError("password_long", `Use a password of at most ${PASSWORD_MAX} characters.`, 400, { max: PASSWORD_MAX });
  if (TOO_COMMON.has(password.toLowerCase()) || /^(.)\1+$/.test(password) || (!!phone && /^[+\d\s-]+$/.test(password) && normalizePhone(password) === normalizePhone(phone)))
    throw new RuleError("password_weak", "That password is too easy to guess. Choose another one.", 400);
  return password;
}
