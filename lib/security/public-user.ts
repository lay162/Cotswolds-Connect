import type { PlatformUser } from "@/lib/platform/local/types";

export type SessionUser = Omit<PlatformUser, "passwordHash">;

export function toSessionUser(user: PlatformUser): SessionUser {
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}