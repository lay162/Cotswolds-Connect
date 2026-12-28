import { canAccessAdmin, canModerate, getCurrentUser } from "@/lib/platform/session";
import { requireAccess } from "@/lib/security/route-guard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  requireAccess(
    user,
    !!user && (canAccessAdmin(user.role) || canModerate(user.role)),
    { nextPath: "/admin", reason: "admin" },
  );
  return children;
}