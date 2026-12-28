import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { searchAuditLog } from "@/lib/repositories/audit-log";
import { getCurrentUser } from "@/lib/platform/session";
import { readLocalStore } from "@/lib/platform/local/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Audit log" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function param(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function AdminAuditPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) return null;

  const sp = await searchParams;
  const q = param(sp.q);
  const entity = param(sp.entity);
  const entityId = param(sp.entityId);
  const actorUserId = param(sp.actor);
  const actionPrefix = param(sp.action);
  const from = param(sp.from);
  const to = param(sp.to);

  const entries = await searchAuditLog(user, {
    q: q || undefined,
    entity: entity || undefined,
    entityId: entityId || undefined,
    actorUserId: actorUserId || undefined,
    actionPrefix: actionPrefix || undefined,
    from: from ? `${from}T00:00:00.000Z` : undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined,
    limit: 150,
  });

  const users = readLocalStore().users;

  return (
    <SectionShell
      title="Administrative audit log"
      description="Read-only history of platform actions. Records cannot be edited or deleted."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <AdminSubnav user={user} />
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Admin hub
        </Link>
      </div>

      <form method="get" className="mb-8 grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-3">
        <Input name="q" placeholder="Search keywords" defaultValue={q} />
        <Input name="entity" placeholder="Entity type" defaultValue={entity} />
        <Input name="entityId" placeholder="Record id" defaultValue={entityId} />
        <Input name="actor" placeholder="Actor user id" defaultValue={actorUserId} />
        <Input name="action" placeholder="Action prefix" defaultValue={actionPrefix} />
        <Input name="from" type="date" defaultValue={from} />
        <Input name="to" type="date" defaultValue={to} />
        <Button type="submit" className="md:col-span-3 w-fit">
          Search
        </Button>
      </form>

      <p className="mb-4 text-sm text-muted-foreground">{entries.length} matching entries</p>
      <ul className="space-y-4 text-sm">
        {entries.map((e) => {
          const actor = users.find((u) => u.id === e.actorUserId);
          return (
            <li key={e.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{e.action}</span>
                <time className="text-xs text-muted-foreground">
                  {new Date(e.at).toLocaleString("en-GB")}
                </time>
              </div>
              <p className="text-muted-foreground">
                {e.entity} · <span className="font-mono">{e.entityId}</span>
                {e.regionSlug && <> · {e.regionSlug}</>}
              </p>
              {actor && (
                <p className="text-xs text-muted-foreground">
                  By {actor.displayName} ({actor.id})
                </p>
              )}
              {e.detail && <p className="mt-2">{e.detail}</p>}
              {e.beforeState && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs">Before</summary>
                  <pre className="mt-1 max-h-40 overflow-auto rounded bg-muted p-2 text-xs">
                    {e.beforeState}
                  </pre>
                </details>
              )}
              {e.afterState && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs">After</summary>
                  <pre className="mt-1 max-h-40 overflow-auto rounded bg-muted p-2 text-xs">
                    {e.afterState}
                  </pre>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}