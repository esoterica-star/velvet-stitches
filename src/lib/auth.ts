/**
 * ─────────────────────────────────────────────────────────────
 *  ADMIN AUTH — one shared password, signed session cookie.
 *
 *  Set ADMIN_PASSWORD in Vercel (Settings → Environment
 *  Variables). The cookie is an HMAC of an expiry timestamp
 *  keyed with the password, so it can't be forged without it.
 * ─────────────────────────────────────────────────────────────
 */
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "vs_admin";
const THIRTY_DAYS = 30 * 24 * 60 * 60; // seconds

function hmac(value: string): string {
  return createHmac("sha256", process.env.ADMIN_PASSWORD ?? "")
    .update(value)
    .digest("hex");
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

/** Constant-time password check. */
export function passwordMatches(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) return false;
  const a = createHmac("sha256", "vs-verify").update(input).digest();
  const b = createHmac("sha256", "vs-verify").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function startSession(): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + THIRTY_DAYS;
  const token = `${exp}.${hmac(`vs-admin.${exp}`)}`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAuthed(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return false;
  const [expStr, sig] = raw.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now() || !sig) return false;
  const expected = Buffer.from(hmac(`vs-admin.${expStr}`), "hex");
  const given = Buffer.from(sig, "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Guard for server actions — throws if not signed in. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAuthed())) {
    throw new Error("Not signed in — reload the admin page and log in again.");
  }
}
