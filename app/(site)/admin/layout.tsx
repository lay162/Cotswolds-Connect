import { redirect } from "next/navigation";
import { canAccessAdmin, canModerate, getCurrentUser } from "@/lib/platform/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || (!canAccessAdmin(user.role) && !canModerate(user.role))) {
    redirect(`/login?next=/admin`);
  }
  return children;
}