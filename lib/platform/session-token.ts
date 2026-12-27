import { createHmac, timingSafeEqual } from "node:crypto";
export type AppSession = {
  userId: string;
  issuedAt: string;
};
import { localDevAuthEnabled } from "@/lib/platform/runtime";

function signingSecret(): string | null {
  if (!localDevAuthEnabled()) return null;
  const fromEnv = process.env.SESSION_SIGNING_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "development") {
    return "local-dev-session-secret-change-me";
  }
  return null;
}

export function issueSessionToken(session: AppSession): string | null {
  const secret = signingSecret();
  if (!secret) return null;
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `v1.${payload}.${sig}`;
}

export function parseSessionToken(raw: string): AppSession | null {
  const secret = signingSecret();
  if (!secret) return null;
  const parts = raw.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const [, payload, sig] = parts;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  try {
    const a = Buffer.from(sig, "base64url");
    const b = Buffer.from(expected, "base64url");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as AppSession;
  } catch {
    return null;
  }
}