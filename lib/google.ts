import "server-only";
import crypto from "node:crypto";
import { hmac, safeEqual } from "./crypto";
import { appSecret } from "./session";

/**
 * "Continue with Google": the standard OAuth 2.0 / OpenID Connect authorization-code flow with PKCE, written out (no extra library).
 *
 *   1. start: we make a random state, nonce and PKCE verifier, keep them in a short-lived signed cookie, and send the browser to Google.
 *   2. Google sends the person back to /api/auth/google/callback with a code and our state.
 *   3. we check the state against the cookie, swap the code for an ID token (with the client secret and the PKCE verifier), and verify the token the way Google's docs say:
 *      its RSA signature against Google's published keys, issuer, audience (our client id), expiry, our nonce, and that Google verified the e-mail address.
 *
 * Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (Google Cloud Console > APIs & Services > Credentials > OAuth client ID, type "Web application", with the redirect URI
 * https://YOUR-DOMAIN/api/auth/google/callback). Without them the button says Google sign-in is not set up. The three endpoint settings below exist so tests can point at a stand-in.
 */
export const GOOGLE_COOKIE = "sap_google";
export const GOOGLE_PENDING_COOKIE = "sap_google_pending";
export const googleConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const urls = () => ({
  auth: process.env.GOOGLE_AUTH_URL || "https://accounts.google.com/o/oauth2/v2/auth",
  token: process.env.GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token",
  certs: process.env.GOOGLE_CERTS_URL || "https://www.googleapis.com/oauth2/v3/certs",
  issuers: process.env.GOOGLE_ISSUER ? [process.env.GOOGLE_ISSUER] : ["https://accounts.google.com", "accounts.google.com"],
});

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const rand = (n = 32) => crypto.randomBytes(n).toString("base64url");
/** A signed, expiring value for a cookie (HMAC with the app secret): tampering or expiry makes it unreadable. */
export function seal(payload: Record<string, unknown>, ttlSec: number): string {
  const body = b64(JSON.stringify({ ...payload, exp: Date.now() + ttlSec * 1000 }));
  return `${body}.${hmac(appSecret(), `google:${body}`)}`;
}
export function unseal<T = Record<string, unknown>>(v: string | undefined): (T & { exp: number }) | null {
  if (!v) return null;
  const i = v.lastIndexOf("."); if (i <= 0) return null;
  const body = v.slice(0, i);
  if (!safeEqual(v.slice(i + 1), hmac(appSecret(), `google:${body}`))) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")); return typeof p.exp === "number" && p.exp > Date.now() ? p : null; } catch { return null; }
}

export interface GoogleFlow { state: string; nonce: string; verifier: string; role: string; mode: "signin" | "register"; next?: string }
export const redirectUri = (origin: string) => `${origin}/api/auth/google/callback`;

export function startFlow(i: { role: string; mode: "signin" | "register"; next?: string; origin: string }): { url: string; cookie: string } {
  const flow: GoogleFlow = { state: rand(), nonce: rand(), verifier: rand(48), role: i.role, mode: i.mode, next: i.next };
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: redirectUri(i.origin), response_type: "code", scope: "openid email profile",
    state: flow.state, nonce: flow.nonce, code_challenge: b64(crypto.createHash("sha256").update(flow.verifier).digest()), code_challenge_method: "S256",
    prompt: "select_account",
  });
  return { url: `${urls().auth}?${q}`, cookie: seal({ ...flow }, 600) };
}

export interface GoogleIdentity { sub: string; email: string; emailVerified: boolean; name: string }
export class GoogleError extends Error { constructor(public code: "state" | "exchange" | "token" | "email_unverified", message: string) { super(message); } }

let certCache: { at: number; keys: JsonWebKey[] & { kid?: string }[] } | null = null;
async function googleKeys(force = false) {
  if (!force && certCache && Date.now() - certCache.at < 3600_000) return certCache.keys;
  const r = await fetch(urls().certs, { signal: AbortSignal.timeout(8000), cache: "no-store" });
  if (!r.ok) throw new GoogleError("token", "could not fetch Google's keys");
  certCache = { at: Date.now(), keys: (await r.json()).keys }; return certCache.keys;
}

/** Verifies an ID token (RS256) exactly as Google documents. Exported for tests. */
export async function verifyIdToken(idToken: string, nonce: string): Promise<GoogleIdentity> {
  const [h, p, s] = idToken.split("."); if (!h || !p || !s) throw new GoogleError("token", "malformed token");
  const header = JSON.parse(Buffer.from(h, "base64url").toString()), claims = JSON.parse(Buffer.from(p, "base64url").toString());
  if (header.alg !== "RS256") throw new GoogleError("token", "unexpected signing algorithm");
  let jwk = (await googleKeys()).find((k) => (k as { kid?: string }).kid === header.kid);
  if (!jwk) jwk = (await googleKeys(true)).find((k) => (k as { kid?: string }).kid === header.kid);
  if (!jwk) throw new GoogleError("token", "unknown signing key");
  const ok = crypto.verify("RSA-SHA256", Buffer.from(`${h}.${p}`), crypto.createPublicKey({ key: jwk, format: "jwk" } as never), Buffer.from(s, "base64url"));
  if (!ok) throw new GoogleError("token", "bad signature");
  if (!urls().issuers.includes(claims.iss)) throw new GoogleError("token", "wrong issuer");
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(process.env.GOOGLE_CLIENT_ID)) throw new GoogleError("token", "wrong audience");
  if (typeof claims.exp !== "number" || claims.exp * 1000 < Date.now() - 60_000) throw new GoogleError("token", "expired token");
  if (!claims.nonce || !safeEqual(String(claims.nonce), nonce)) throw new GoogleError("token", "wrong nonce");
  if (!claims.sub || !claims.email) throw new GoogleError("token", "missing identity");
  if (claims.email_verified !== true && claims.email_verified !== "true") throw new GoogleError("email_unverified", "Google has not verified this e-mail address");
  return { sub: String(claims.sub), email: String(claims.email).toLowerCase(), emailVerified: true, name: String(claims.name || claims.email.split("@")[0]) };
}

/** Steps 2 and 3: check the state against the cookie, swap the code for a token, verify it. */
export async function finishFlow(i: { code: string; state: string; cookie: string | undefined; origin: string }): Promise<{ identity: GoogleIdentity; flow: GoogleFlow }> {
  const flow = unseal<GoogleFlow>(i.cookie);
  if (!flow || !i.state || !safeEqual(flow.state, i.state)) throw new GoogleError("state", "the sign-in was not started here, or took too long");
  const r = await fetch(urls().token, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(8000), cache: "no-store",
    body: new URLSearchParams({ code: i.code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: redirectUri(i.origin), grant_type: "authorization_code", code_verifier: flow.verifier }),
  });
  if (!r.ok) throw new GoogleError("exchange", `Google refused the code (${r.status})`);
  const j = await r.json(); if (!j.id_token) throw new GoogleError("exchange", "Google sent no identity token");
  return { identity: await verifyIdToken(j.id_token, flow.nonce), flow: flow as unknown as GoogleFlow };
}

/** The address this site is reached at (for the redirect URI): SITE_URL if set, else what the request says. */
export function siteOrigin(req: Request): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = req.headers, host = h.get("x-forwarded-host") || h.get("host") || new URL(req.url).host;
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
