import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { adminVerificationOverrideAction } from "@/app/actions/verification-admin";
import { Button } from "@/components/ui/button";
import {
  listCasesByQueue,
  listVerificationCasesForAdmin,
} from "@/lib/repositories/verification";
import { canAccessAdmin, getCurrentUser } from "@/lib/platform/session";
import { requireAccess } from "@/lib/security/route-guard";

const QUEUES = [
  ["human_assist", "Needs human assistance"],
  ["info_required", "Further information"],
  ["external_pending", "Awaiting external checks"],
  ["failed", "Failed / rejected"],
  ["insurance_expiring", "Insurance expiring soon"],
  ["expired_revoked", "Expired / suspended / revoked"],
  ["auto_approved", "Automatically cleared checks"],
] as const;

export default async function AdminVerificationPage() {
  const user = await getCurrentUser();
  requireAccess(user, !!user && canAccessAdmin(user.role), {
    nextPath: "/admin/verification",
    reason: "verification_admin",
  });
  const all = await listVerificationCasesForAdmin();

  return (
    <SectionShell
      title="Verification dashboard"
      description="Automated-first verification — override individual checks with a recorded reason."
    >
      <p className="text-sm text-muted-foreground mb-6">
        <Link href="/admin" className="underline">
          ← Main admin
        </Link>
      </p>
      {QUEUES.map(([queue, label]) => {
        const rows = listCasesByQueue(all, queue);
        if (!rows.length) return null;
        return (
          <section key={queue} className="mb-10">
            <h2 className="font-heading text-xl font-semibold mb-3">
              {label} ({rows.length})
            </h2>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th className="p-3">Case</th>
                    <th className="p-3">Business</th>
                    <th className="p-3">Structure</th>
                    <th className="p-3">Checks</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id} className="border-t align-top">
                      <td className="p-3 font-mono text-xs">{c.id}</td>
                      <td className="p-3">{c.tradingName}</td>
                      <td className="p-3">{c.structure}</td>
                      <td className="p-3">
                        <ul className="space-y-1">
                          {c.checks.map((ch) => (
                            <li key={ch.checkId}>
                              <span className="font-mono text-xs">{ch.checkId}</span>:{" "}
                              {ch.outcome}
                              {ch.reason ? (
                                <span className="block text-xs text-muted-foreground">
                                  {ch.reason}
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                        {c.documents.length > 0 && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            {c.documents.length} private document record(s) — redacted summaries
                            only
                          </p>
                        )}
                      </td>
                      <td className="p-3 space-y-2 min-w-[220px]">
                        {c.checks
                          .filter((ch) =>
                            [
                              "admin_review_required",
                              "pending_external",
                              "document_checked_not_independent",
                            ].includes(ch.outcome),
                          )
                          .slice(0, 3)
                          .map((ch) => (
                            <form
                              key={ch.checkId}
                              action={adminVerificationOverrideAction}
                              className="flex flex-col gap-1 border rounded-lg p-2"
                            >
                              <input type="hidden" name="caseId" value={c.id} />
                              <input type="hidden" name="checkId" value={ch.checkId} />
                              <select
                                name="outcome"
                                className="h-8 rounded border px-2 text-xs"
                                defaultValue="auto_verified"
                              >
                                <option value="auto_verified">Confirm (auto_verified)</option>
                                <option value="rejected">Reject</option>
                                <option value="suspended_revoked">Suspend / revoke</option>
                                <option value="further_info_required">Request info</option>
                              </select>
                              <input
                                name="reason"
                                required
                                placeholder="Recorded reason"
                                className="h-8 rounded border px-2 text-xs"
                              />
                              <Button type="submit" size="sm" variant="outline">
                                Override {ch.checkId}
                              </Button>
                            </form>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
      {all.length === 0 && (
        <p className="text-muted-foreground text-sm">No verification cases in the local store.</p>
      )}
    </SectionShell>
  );
}