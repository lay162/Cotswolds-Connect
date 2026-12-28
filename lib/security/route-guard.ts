import { redirect } from "next/navigation";
import type { SessionUser } from "@/lib/security/public-user";

/** Unauthenticated users → login; authenticated but denied → access-denied. */
export function requireAccess(
  user: SessionUser | null,
  allowed: boolean,
  opts: { nextPath: string; reason: string },
): SessionUser {
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(opts.nextPath)}`);
  }
  if (!allowed) {
    redirect(`/access-denied?reason=${encodeURIComponent(opts.reason)}`);
  }
  return user;
}

export function requireSignedIn(
  user: SessionUser | null,
  nextPath: string,
): SessionUser {
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}