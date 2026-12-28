import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformUser } from "@/lib/platform/local/types";
import { assertBusinessInAdminScope } from "@/lib/admin/access";
import type { BusinessVerificationCase } from "./types";

export function canAccessVerificationCase(
  user: Pick<PlatformUser, "id" | "role" | "adminRegionSlugs">,
  verificationCase: BusinessVerificationCase,
): boolean {
  if (user.role === "super_admin") return true;
  if (user.role === "regional_admin") {
    const business = readLocalStore().businesses.find(
      (b) => b.id === verificationCase.businessId,
    );
    try {
      assertBusinessInAdminScope(user, business);
      return true;
    } catch {
      return false;
    }
  }
  return verificationCase.applicantUserId === user.id;
}

export function assertCanAccessVerificationCase(
  user: Pick<PlatformUser, "id" | "role" | "adminRegionSlugs">,
  verificationCase: BusinessVerificationCase,
): void {
  if (!canAccessVerificationCase(user, verificationCase)) {
    throw new Error("Not authorised to access this verification evidence");
  }
}