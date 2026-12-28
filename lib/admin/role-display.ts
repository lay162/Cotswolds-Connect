import type { UserRole } from "@/lib/platform/local/types";

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super administrator",
  regional_admin: "Regional administrator",
  moderator: "Moderator",
  business_owner: "Business owner",
  resident: "Resident",
};

export function formatRoleLabel(role: UserRole): string {
  return ROLE_LABELS[role] ?? role;
}