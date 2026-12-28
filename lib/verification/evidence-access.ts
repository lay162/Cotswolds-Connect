import type { PlatformUser } from "@/lib/platform/local/types";
import type { BusinessVerificationCase } from "./types";

export function canAccessVerificationCase(
  user: Pick<PlatformUser, "id" | "role">,
  verificationCase: BusinessVerificationCase,
): boolean {
  if (user.role === "super_admin" || user.role === "regional_admin") return true;
  return verificationCase.applicantUserId === user.id;
}

export function assertCanAccessVerificationCase(
  user: Pick<PlatformUser, "id" | "role">,
  verificationCase: BusinessVerificationCase,
): void {
  if (!canAccessVerificationCase(user, verificationCase)) {
    throw new Error("Not authorised to access this verification evidence");
  }
}