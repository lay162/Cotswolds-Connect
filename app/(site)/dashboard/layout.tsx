import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/platform/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  if (user.role !== "business_owner" && user.role !== "super_admin") {
    redirect("/account");
  }
  return children;
}