import Link from "next/link";
import type { SessionUser } from "@/lib/platform/session";
import { canAccessAdmin, canAccessAnalytics, isSuperAdmin } from "@/lib/platform/session";

export function AdminSubnav({ user }: { user: SessionUser }) {
  const links = [
    { href: "/admin", label: "Hub" },
    { href: "/admin/audit", label: "Audit log" },
    ...(canAccessAnalytics(user.role)
      ? [{ href: "/admin/analytics", label: "Analytics" }]
      : []),
    { href: "/admin/geography", label: "Geography" },
    ...(canAccessAdmin(user.role)
      ? [{ href: "/admin/verification", label: "Verification" }]
      : []),
    ...(isSuperAdmin(user.role)
      ? [
          { href: "/admin/users", label: "Users" },
          { href: "/admin/regions", label: "Regional admins" },
        ]
      : []),
  ];
  return (
    <nav className="flex flex-wrap gap-3 text-sm">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="text-primary hover:underline">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}