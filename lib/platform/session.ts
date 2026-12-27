import { cookies } from "next/headers";
import type { PlatformUser, UserRole } from "@/lib/platform/local/types";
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

export async function getCurrentUser(): Promise<PlatformUser | null> {
  if (!localDevAuthEnabled()) return null;
  const session = await getSession();
  if (!session) return null;
  const store = readLocalStore();
  return store.users.find((u) => u.id === session.userId) ?? null;
}

export async function setSession(userId: string) {
  if (!localDevAuthEnabled()) return;
  const token = issueSessionToken({
    userId,
    issuedAt: new Date().toISOString(),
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
  jar.delete(SESSION_COOKIE);
}

export function canAccessAdmin(role: UserRole): boolean {
  return role === "super_admin" || role === "regional_admin";
}

export function canModerate(role: UserRole): boolean {
  return role === "super_admin" || role === "moderator";
}