/**
 * Password + session helpers for the admin worker.
 *
 * Password: PBKDF2-SHA256, 100k iterations, 16-byte salt, 32-byte hash.
 * Stored as `saltHex$hashHex` in the ADMIN_PASSWORD_HASH secret.
 *
 * Session: a JSON payload ({ u, exp }) base64url-encoded, signed with
 * HMAC-SHA256 using SESSION_SECRET, delivered as an HttpOnly cookie.
 */

const PBKDF2_ITERATIONS = 100_000;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// ─── password ────────────────────────────────────────────────────

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 2) return false;
  const salt = hexToBytes(parts[0]);
  const expected = hexToBytes(parts[1]);
  if (!salt.length || expected.length !== 32) return false;

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derived = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
      keyMaterial,
      256
    )
  );
  return timingSafeEqual(derived, expected);
}

// ─── session cookie ──────────────────────────────────────────────

export interface SessionPayload {
  u: string; // user id — "admin" today, real ids once multi-user lands
  exp: number; // unix seconds
}

export async function issueSession(
  user: string,
  secret: string
): Promise<{ cookie: string; expiresAt: number }> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload: SessionPayload = { u: user, exp };
  const encoded = base64urlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSign(encoded, secret);
  const value = `${encoded}.${sig}`;
  const cookie = [
    `admin_session=${value}`,
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ].join("; ");
  return { cookie, expiresAt: exp };
}

export function clearSessionCookie(): string {
  return [
    "admin_session=",
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Path=/",
    "Max-Age=0",
  ].join("; ");
}

export async function verifySession(
  request: Request,
  secret: string
): Promise<SessionPayload | null> {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;
  const match = /(?:^|;\s*)admin_session=([^;]+)/.exec(cookieHeader);
  if (!match) return null;

  const value = match[1];
  const dot = value.lastIndexOf(".");
  if (dot < 0) return null;
  const encoded = value.slice(0, dot);
  const sig = value.slice(dot + 1);

  const expected = await hmacSign(encoded, secret);
  if (!constantTimeStringEqual(sig, expected)) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(base64urlDecode(encoded)));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  if (typeof payload.u !== "string" || typeof payload.exp !== "number") return null;
  if (payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

// ─── HMAC ────────────────────────────────────────────────────────

async function hmacSign(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
  return base64urlEncode(sig);
}

// ─── encodings ───────────────────────────────────────────────────

function base64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlDecode(s: string): Uint8Array {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) return new Uint8Array();
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    const n = parseInt(hex.slice(i, i + 2), 16);
    if (Number.isNaN(n)) return new Uint8Array();
    out[i / 2] = n;
  }
  return out;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function constantTimeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
