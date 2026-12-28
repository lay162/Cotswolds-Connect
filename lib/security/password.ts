import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** Documented demo password for seed `@demo.cotswoldsconnect.local` accounts in local dev. */
export const LOCAL_DEMO_PASSWORD = "CotswoldsDemo123!";

const PREFIX = "scrypt";
const KEYLEN = 64;
/** OWASP-aligned work factor for interactive login (N=2^14, r=8, p=1). */
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;

export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, KEYLEN, SCRYPT_OPTIONS);
  return `${PREFIX}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== PREFIX) return false;
  const [, saltB64, hashB64] = parts;
  try {
    const salt = Buffer.from(saltB64, "base64url");
    const expected = Buffer.from(hashB64, "base64url");
    const actual = scryptSync(plain, salt, expected.length, SCRYPT_OPTIONS);
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function assertPasswordStrength(password: string): string | null {
  if (password.length < 10) return "Use at least 10 characters for your password.";
  if (password.length > 128) return "Password is too long (max 128 characters).";
  return null;
}