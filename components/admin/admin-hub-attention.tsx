import Link from "next/link";
import type { SessionUser } from "@/lib/platform/session";
import { canAccessAdmin } from "@/lib/platform/session";
import { adminCountyScope } from "@/lib/admin/regions";

export type AttentionCounts = {
  claims: number;
  applications: number;
  founding: number;
  pendingNews: number;
  moderationReviews: number;
  pendingEvents: number;
  pendingOffers: number;
  pendingJobs: number;
  pendingReviewResponses: number;
  openReports: number;
  pendingPosts: number;
};

function totalModeration(c: AttentionCounts): number {
  return (
    c.pendingNews +
    c.moderationReviews +
    c.pendingEvents +
    c.pendingOffers +
    c.pendingJobs +
    c.pendingReviewResponses +
    c.openReports +
    c.pendingPosts
  );
}

export function AdminHubAttention({
  user,
  counts,
}: {
  user: SessionUser;
  counts: AttentionCounts;
}) {
  const staff = canAccessAdmin(user.role);
  const modTotal = totalModeration(counts);
  const adminQueue =
    counts.claims + counts.applications + counts.founding;
  const nothing = modTotal === 0 && (!staff || adminQueue === 0);

  return (
    <div className="mb-8 space-y-4">
      {user.role === "regional_admin" && (
        <p className="rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          Regional view — lists are limited to{" "}
          <strong>
            {(() => {
              const scope = adminCountyScope(user);
              if (!scope || scope.size === 0) return "your assigned counties";
              return [...scope]
                .map((c) => c.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()))
                .join(", ");
            })()}
          </strong>
          .
          National administrators see all regions.
        </p>
      )}
      {user.role === "moderator" && (
        <p className="rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          Moderator hub — publish or reject community content and member submissions. Business
          applications, founding, and verification tools require an administrator account.{" "}
          <Link href="/admin/audit" className="text-primary underline">
            Audit log
          </Link>
        </p>
      )}
      {nothing ? (
        <p className="rounded-xl border px-4 py-3 text-sm text-muted-foreground">
          No items need action in your queues right now. Demonstration pending rows appear after a
          fresh local store reset (`npm run dev` / CI prepare).
        </p>
      ) : (
        <div className="rounded-xl border bg-card px-4 py-3 text-sm">
          <p className="font-medium text-foreground">Needs attention</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {staff && counts.claims > 0 && (
              <li>
                <a href="#claims" className="text-primary underline">
                  {counts.claims} ownership claim(s)
                </a>
              </li>
            )}
            {staff && counts.applications > 0 && (
              <li>
                <a href="#applications" className="text-primary underline">
                  {counts.applications} business application(s)
                </a>
              </li>
            )}
            {staff && counts.founding > 0 && (
              <li>
                <a href="#founding" className="text-primary underline">
                  {counts.founding} founding application(s)
                </a>
              </li>
            )}
            {counts.pendingNews > 0 && (
              <li>{counts.pendingNews} news article(s) awaiting publish</li>
            )}
            {counts.moderationReviews > 0 && (
              <li>{counts.moderationReviews} review(s) to moderate</li>
            )}
            {counts.pendingEvents > 0 && (
              <li>{counts.pendingEvents} event(s) pending approval</li>
            )}
            {counts.pendingOffers > 0 && (
              <li>{counts.pendingOffers} offer(s) pending approval</li>
            )}
            {counts.pendingJobs > 0 && (
              <li>{counts.pendingJobs} job(s) pending approval</li>
            )}
            {counts.pendingReviewResponses > 0 && (
              <li>{counts.pendingReviewResponses} review response(s)</li>
            )}
            {counts.openReports > 0 && (
              <li>{counts.openReports} open community report(s)</li>
            )}
            {counts.pendingPosts > 0 && (
              <li>{counts.pendingPosts} community post(s) to review</li>
            )}
          </ul>
          {staff && (
            <p className="mt-3 text-xs text-muted-foreground">
              Verification cases: use{" "}
              <Link href="/admin/verification" className="underline">
                Verification dashboard
              </Link>{" "}
              (administrators only).
            </p>
          )}
        </div>
      )}
    </div>
  );
}