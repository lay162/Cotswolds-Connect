import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { formatRoleLabel } from "@/lib/admin/role-display";
import { listUsersForAdmin } from "@/lib/repositories/users";
import { getCurrentUser, isSuperAdmin } from "@/lib/platform/session";
import { requireAccess } from "@/lib/security/route-guard";

export const metadata = { title: "Platform users" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function param(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function AdminUsersPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  requireAccess(user, !!user && isSuperAdmin(user.role), {
    nextPath: "/admin/users",
    reason: "admin",
  });
  if (!user) return null;

  const sp = await searchParams;
  const q = param(sp.q).trim().toLowerCase();
  const roleFilter = param(sp.role);

  let users = listUsersForAdmin();
  if (roleFilter) users = users.filter((u) => u.role === roleFilter);
  if (q) {
    users = users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q),
    );
  }

  return (
    <SectionShell
      title="Platform users"
      description="Local development accounts in the JSON store. Role changes use Regional admins or seed — not editable here."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <AdminSubnav user={user} />
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Admin hub
        </Link>
      </div>

      <form method="get" className="mb-6 flex flex-wrap gap-3 rounded-xl border p-4">
        <input
          name="q"
          placeholder="Search name or email"
          defaultValue={q}
          className="h-9 min-w-[14rem] flex-1 rounded-md border px-3 text-sm"
        />
        <select
          name="role"
          defaultValue={roleFilter}
          className="h-9 rounded-md border px-3 text-sm"
        >
          <option value="">All roles</option>
          <option value="super_admin">Super administrator</option>
          <option value="regional_admin">Regional administrator</option>
          <option value="moderator">Moderator</option>
          <option value="business_owner">Business owner</option>
          <option value="resident">Resident</option>
        </select>
        <button type="submit" className="h-9 rounded-md bg-primary px-4 text-sm text-primary-foreground">
          Filter
        </button>
      </form>

      <p className="mb-4 text-sm text-muted-foreground">{users.length} account(s)</p>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Regions / business</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="px-3 py-2">{u.displayName}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{formatRoleLabel(u.role)}</td>
                <td className="px-3 py-2 text-muted-foreground">
                  {u.role === "regional_admin"
                    ? (u.adminRegionSlugs?.join(", ") ?? "—")
                    : u.businessId
                      ? `Business ${u.businessId}`
                      : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionShell>
  );
}