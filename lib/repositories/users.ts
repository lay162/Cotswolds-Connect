import { AdminAccessError, assertSuperAdmin } from "@/lib/admin/access";
import { getAdminRegion } from "@/lib/admin/regions";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { NotificationPreferences, PlatformUser } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertPasswordStrength, hashPassword, verifyPassword } from "@/lib/security/password";
import { toSessionUser, type SessionUser } from "@/lib/security/public-user";

export function findUserByEmail(email: string): PlatformUser | undefined {
  const norm = email.trim().toLowerCase();
  return readLocalStore().users.find((u) => u.email.toLowerCase() === norm);
}

export function getUserById(userId: string): PlatformUser | undefined {
  return readLocalStore().users.find((u) => u.id === userId);
}

/** Super-admin directory — never exposes password hashes. */
export function listUsersForAdmin(): Omit<PlatformUser, "passwordHash">[] {
  return readLocalStore().users.map(({ passwordHash: _p, ...rest }) => rest);
}

export async function registerResident(input: {
  email: string;
  displayName: string;
  password: string;
  homeTownSlug: string;
  interestSlugs: string[];
  newsletterOptIn: boolean;
  consentVersion: string;
}): Promise<SessionUser> {
  if (!usesLocalDatabase()) throw new Error("Registration unavailable");
  const email = input.email.trim().toLowerCase();
  if (findUserByEmail(email)) {
    throw new Error("An account with this email already exists. Sign in instead.");
  }
  const now = new Date().toISOString();
  const user: PlatformUser = {
    id: `usr-${Date.now()}`,
    email,
    displayName: input.displayName.trim(),
    role: "resident",
    homeTownSlug: input.homeTownSlug,
    interests: input.interestSlugs.length ? input.interestSlugs : undefined,
    passwordHash: hashPassword(input.password),
    createdAt: now,
  };
  await updateLocalStore((s) => {
    s.users.push(user);
  });
  await logAudit({
    actorUserId: user.id,
    action: "resident_registered",
    entity: "user",
    entityId: user.id,
    detail: JSON.stringify({
      homeTownSlug: input.homeTownSlug,
      interests: input.interestSlugs,
      newsletter: input.newsletterOptIn,
      consent: input.consentVersion,
    }),
  });
  return toSessionUser(user);
}

export async function updateOwnProfile(
  userId: string,
  viewerUserId: string,
  patch: {
    displayName?: string;
    homeTownSlug?: string;
    interests?: string[];
  },
): Promise<SessionUser> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  if (userId !== viewerUserId) throw new Error("Forbidden");
  const now = new Date().toISOString();
  let updated: PlatformUser | undefined;
  await updateLocalStore((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new Error("User not found");
    if (patch.displayName !== undefined) u.displayName = patch.displayName.trim();
    if (patch.homeTownSlug !== undefined) u.homeTownSlug = patch.homeTownSlug || undefined;
    if (patch.interests !== undefined) {
      u.interests = patch.interests.length ? patch.interests : undefined;
    }
    u.updatedAt = now;
    updated = toSessionUser(u);
  });
  if (!updated) throw new Error("User not found");
  await logAudit({
    actorUserId: viewerUserId,
    action: "profile_updated",
    entity: "user",
    entityId: userId,
  });
  return updated;
}

export async function changeOwnPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  const strength = assertPasswordStrength(newPassword);
  if (strength) throw new Error(strength);
  if (currentPassword === newPassword) {
    throw new Error("Choose a new password that is different from your current password.");
  }
  const user = getUserById(userId);
  if (!user?.passwordHash) throw new Error("User not found");
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    throw new Error("Current password is incorrect.");
  }
  const passwordHash = hashPassword(newPassword);
  await updateLocalStore((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new Error("User not found");
    u.passwordHash = passwordHash;
    u.sessionEpoch = (u.sessionEpoch ?? 0) + 1;
    u.updatedAt = new Date().toISOString();
  });
  await logAudit({
    actorUserId: userId,
    action: "password_changed",
    entity: "user",
    entityId: userId,
  });
}

export async function recordPasswordResetRequest(email: string): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  const norm = email.trim().toLowerCase();
  if (!norm.includes("@")) return;
  const exists = !!findUserByEmail(norm);
  await logAudit({
    action: "password_reset_requested",
    entity: "user",
    entityId: exists ? findUserByEmail(norm)!.id : norm,
    detail: exists ? "account_found" : "no_account",
  });
}

export async function assignAdminRegions(
  actor: Pick<PlatformUser, "id" | "role">,
  targetUserId: string,
  regionSlugs: string[],
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  assertSuperAdmin(actor);
  if (actor.id === targetUserId) {
    throw new AdminAccessError("Administrators cannot change their own regional permissions");
  }
  const unique = [...new Set(regionSlugs.filter(Boolean))];
  for (const slug of unique) {
    if (!getAdminRegion(slug)) throw new Error(`Unknown admin region: ${slug}`);
  }
  const before = getUserById(targetUserId);
  await updateLocalStore((s) => {
    const u = s.users.find((x) => x.id === targetUserId);
    if (!u) throw new Error("User not found");
    if (u.role !== "regional_admin") {
      throw new AdminAccessError("Regional assignments apply only to regional_admin users");
    }
    u.adminRegionSlugs = unique;
    u.updatedAt = new Date().toISOString();
  });
  const after = getUserById(targetUserId);
  await logAudit({
    actorUserId: actor.id,
    action: "admin_regions_assigned",
    entity: "user",
    entityId: targetUserId,
    before,
    after: after ? { id: after.id, role: after.role, adminRegionSlugs: after.adminRegionSlugs } : undefined,
  });
}

export async function updateNotificationPreferences(
  userId: string,
  viewerUserId: string,
  preferences: NotificationPreferences,
): Promise<void> {
  if (!usesLocalDatabase()) throw new Error("Unavailable");
  if (userId !== viewerUserId) throw new Error("Forbidden");
  await updateLocalStore((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new Error("User not found");
    u.notificationPreferences = { ...u.notificationPreferences, ...preferences };
    u.updatedAt = new Date().toISOString();
  });
  await logAudit({
    actorUserId: viewerUserId,
    action: "notification_preferences_updated",
    entity: "user",
    entityId: userId,
  });
}