import { cookies } from "next/headers";
import type { UserRole } from "@/lib/platform/local/types";
import { toSessionUser, type SessionUser } from "@/lib/security/public-user";
import { readLocalStore } from "@/lib/platform/local/store";
import { SESSION_COOKIE } from "@/lib/platform/cookie";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import {
  issueSessionToken,
  parseSessionToken,
  type AppSession,
} from "@/lib/platform/session-token";

export { SESSION_COOKIE } from "@/lib/platform/cookie";
export type { AppSession } from "@/lib/platform/session-token";

export async function getSession(): Promise<AppSession | null> {
  if (!localDevAuthEnabled()) return null;
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  return parseSessionToken(raw);
}

export type { SessionUser } from "@/lib/security/public-user";

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!localDevAuthEnabled()) return null;
  const session = await getSession();
  if (!session) return null;
  const store = readLocalStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) return null;
  const epoch = user.sessionEpoch ?? 0;
  const sessionEpoch = session.sessionEpoch ?? 0;
  if (sessionEpoch !== epoch) return null;
  return toSessionUser(user);
}

export async function setSession(userId: string) {
  if (!localDevAuthEnabled()) return;
  const store = readLocalStore();
  const user = store.users.find((u) => u.id === userId);
  const sessionEpoch = user?.sessionEpoch ?? 0;
  const token = issueSessionToken({
    userId,
    issuedAt: new Date().toISOString(),
    sessionEpoch,
  });
  if (!token) return;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function canAccessAdmin(role: UserRole): boolean {
  return role === "super_admin" || role === "regional_admin";
}

export function canModerate(role: UserRole): boolean {
  return role === "super_admin" || role === "moderator" || role === "regional_admin";
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === "super_admin";
}

export function canAccessAnalytics(role: UserRole): boolean {
  return role === "super_admin" || role === "regional_admin";
}