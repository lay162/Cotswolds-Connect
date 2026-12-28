import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { assignRegionalAdminRegionsAction } from "@/app/actions/admin-ops";
import { listAdminRegions } from "@/lib/admin/regions";
import { readLocalStore } from "@/lib/platform/local/store";
import { getCurrentUser, isSuperAdmin } from "@/lib/platform/session";
import { requireAccess } from "@/lib/security/route-guard";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Regional administrators" };

export default async function AdminRegionsPage() {
  const session = await getCurrentUser();
  const user = requireAccess(session, !!session && isSuperAdmin(session.role), {
    nextPath: "/admin/regions",
    reason: "admin",
  });

  const regions = listAdminRegions();
  const regionalAdmins = readLocalStore().users.filter((u) => u.role === "regional_admin");

  return (
    <SectionShell
      title="Regional administrators"
      description="Assign county-level Cotswolds regions. Regional admins cannot change their own assignments."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <AdminSubnav user={user} />
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Admin hub
        </Link>
      </div>

      {regionalAdmins.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No regional_admin accounts in the seed store. Create users with role{" "}
          <code className="text-xs">regional_admin</code> locally, then assign regions here.
        </p>
      ) : (
        <ul className="space-y-8">
          {regionalAdmins.map((admin) => (
            <li key={admin.id} className="rounded-2xl border bg-card p-6">
              <h2 className="font-medium">
                {admin.displayName}{" "}
                <span className="text-sm font-normal text-muted-foreground">({admin.id})</span>
              </h2>
              <form action={assignRegionalAdminRegionsAction} className="mt-4 space-y-3">
                <input type="hidden" name="userId" value={admin.id} />
                <ul className="grid gap-2 sm:grid-cols-2">
                  {regions.map((r) => (
                    <li key={r.slug}>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          name={`region_${r.slug}`}
                          defaultChecked={admin.adminRegionSlugs?.includes(r.slug)}
                          className="size-4 rounded border"
                        />
                        {r.name}
                      </label>
                    </li>
                  ))}
                </ul>
                <Button type="submit" size="sm" disabled={admin.id === user.id}>
                  Save regions
                </Button>
                {admin.id === user.id && (
                  <p className="text-xs text-muted-foreground">
                    You cannot change your own regional permissions.
                  </p>
                )}
              </form>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}