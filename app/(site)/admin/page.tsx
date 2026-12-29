import { SectionShell } from "@/components/layout/section-shell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatPlanPrice } from "@/lib/format/membership";
import { formatTownLabel } from "@/lib/format/town";
import {
  geographySettlementCount,
  listBusinessApplications,
  listFoundingApplications,
} from "@/lib/repositories/admin";
import { tailAuditLog } from "@/lib/repositories/audit-log";
import { scopeAdminHubData } from "@/lib/admin/filter-workspace";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { filterByTownScope } from "@/lib/admin/access";
import { readLocalStore } from "@/lib/platform/local/store";
import {
  listAllBusinesses,
  listCategories,
} from "@/lib/repositories/businesses";
import { listAllEvents } from "@/lib/repositories/events";
import { listLeads } from "@/lib/repositories/leads";
import { getFoundingStats, listMembershipPlans } from "@/lib/repositories/membership";
import { listAllNews, listNewsByStatus } from "@/lib/repositories/news";
import { listReviewsForModeration } from "@/lib/repositories/reviews";
import {
  approveBusinessAppAction,
  approveBusinessClaimAction,
  approveEventAction,
  approveOfferAction,
  markBusinessVerificationPendingAction,
  rejectBusinessAppAction,
  rejectBusinessClaimAction,
  rejectEventAction,
  rejectOfferAction,
  requestBusinessAppInfoAction,
  requestBusinessClaimInfoAction,
  revokeBusinessVerificationAction,
  updatePlanPriceAction,
  verifyBusinessAction,
  publishNewsAction,
  rejectNewsAction,
  approveReviewAction,
  rejectReviewAction,
  reassignLeadAction,
  acceptFoundingApplicationAction,
  rejectFoundingApplicationAction,
  approveJobAction,
  rejectJobAction,
  publishReviewResponseAction,
  rejectReviewResponseAction,
  assignBusinessMembershipAction,
} from "@/app/actions/admin";
import { listAllJobs } from "@/lib/repositories/jobs";
import { listReviewsWithPendingResponses } from "@/lib/repositories/reviews";
import { listBusinessClaims } from "@/lib/repositories/ownership";
import { listAllOffers } from "@/lib/repositories/offers";
import {
  approveCommunityPostAction,
  rejectCommunityPostAction,
  resolveCommunityReportAction,
} from "@/app/actions/community";
import {
  listOpenCommunityReports,
  listPendingCommunityPosts,
} from "@/lib/repositories/community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { canAccessAdmin, getCurrentUser, isSuperAdmin } from "@/lib/platform/session";
import { formatRoleLabel } from "@/lib/admin/role-display";
import { AdminHubAttention } from "@/components/admin/admin-hub-attention";
import {
  applicationNeedsAction,
  claimNeedsAction,
  computeAttentionCounts,
  foundingNeedsAction,
} from "@/lib/admin/hub-counts";
import { formatVerificationStatus } from "@/lib/admin/format-status";
import { ADMIN_BUSINESS_PAGE_SIZE, matchesHubSearch } from "@/lib/admin/hub-filter";
import { HubFilters } from "@/components/admin/hub-filters";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = { title: "Admin" };

type AdminPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function spParam(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

function buildAdminHubHref(opts: {
  hubQ: string;
  needsActionOnly: boolean;
  bizPage: number;
}): string {
  const params = new URLSearchParams();
  if (opts.hubQ) params.set("q", opts.hubQ);
  if (opts.needsActionOnly) params.set("needsAction", "1");
  if (opts.bizPage > 1) params.set("bizPage", String(opts.bizPage));
  const q = params.toString();
  return q ? `/admin?${q}` : "/admin";
}

function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            {headers.map((h, idx) => (
              <th
                key={h}
                className={`px-3 py-2 font-medium ${idx === headers.length - 1 ? "sticky right-0 z-10 bg-muted/50" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b last:border-0">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`px-3 py-2 align-top ${j === row.length - 1 ? "sticky right-0 z-10 bg-background shadow-[-6px_0_10px_-8px_rgba(0,0,0,0.35)]" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const user = await getCurrentUser();
  if (!user) return null;

  const sp = await searchParams;
  const hubQ = spParam(sp.q).trim();
  const needsActionOnly = spParam(sp.needsAction) === "1";
  const bizPage = Math.max(1, Number.parseInt(spParam(sp.bizPage) || "1", 10) || 1);
  const planPriceError = spParam(sp.planPriceError) === "invalid";
  const planPriceSaved = spParam(sp.planPriceSaved) === "1";
  const planPriceCode = spParam(sp.plan);

  const raw = await Promise.all([
    listAllBusinesses(),
    listBusinessApplications(),
    listLeads(),
    listAllNews(),
    listAllEvents(),
    listMembershipPlans(),
    listFoundingApplications(),
    getFoundingStats(),
    tailAuditLog(user, 15),
    geographySettlementCount(),
    listCategories(),
    listPendingCommunityPosts(),
    listOpenCommunityReports(),
    listBusinessClaims(),
    listAllOffers(),
    listNewsByStatus("pending"),
    listReviewsForModeration(),
    listAllJobs(),
    listReviewsWithPendingResponses(),
  ]);

  const [
    businessesRaw,
    applicationsRaw,
    leadsRaw,
    newsRaw,
    eventsRaw,
    plans,
    foundingRaw,
    foundingStats,
    audit,
    geoCount,
    categories,
    pendingPostsRaw,
    openReportsRaw,
    claimsRaw,
    allOffersRaw,
    pendingNewsRaw,
    moderationReviewsRaw,
    allJobsRaw,
    pendingReviewResponsesRaw,
  ] = raw;

  const store = readLocalStore();
  const openReportsFiltered = openReportsRaw.filter((report) => {
    if (user.role !== "regional_admin") return true;
    const postId =
      report.targetType === "post"
        ? report.targetId
        : store.comments.find((c) => c.id === report.targetId)?.postId;
    const post = postId ? store.communityPosts.find((p) => p.id === postId) : undefined;
    return filterByTownScope(user, post ? [post] : [], (p) => p.townSlug).length > 0;
  });

  let {
    businesses,
    applications,
    leads,
    news,
    events,
    founding,
    pendingPosts,
    openReports,
    claims,
    allOffers,
    pendingNews,
    moderationReviews,
    allJobs,
    pendingReviewResponses,
  } = scopeAdminHubData(user, {
    businesses: businessesRaw,
    leads: leadsRaw,
    events: eventsRaw,
    allOffers: allOffersRaw,
    allJobs: allJobsRaw,
    news: newsRaw,
    pendingNews: pendingNewsRaw,
    pendingPosts: pendingPostsRaw,
    openReports: openReportsFiltered,
    applications: applicationsRaw,
    founding: foundingRaw,
    moderationReviews: moderationReviewsRaw,
    pendingReviewResponses: pendingReviewResponsesRaw,
    claims: claimsRaw,
  });

  const catName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;

  if (hubQ) {
    businesses = businesses.filter((b) =>
      matchesHubSearch(hubQ, b.name, b.slug, b.id, b.email),
    );
    applications = applications.filter((a) =>
      matchesHubSearch(hubQ, a.businessName, a.contactName, a.email, a.townSlug),
    );
    claims = claims.filter((c) => {
      const biz = businessesRaw.find((b) => b.id === c.businessId);
      return matchesHubSearch(
        hubQ,
        biz?.name,
        c.claimantName,
        c.claimantEmail,
        c.evidenceSummary,
      );
    });
    founding = founding.filter((f) =>
      matchesHubSearch(hubQ, f.businessName, f.contactName, f.email, f.townSlug),
    );
  }
  if (needsActionOnly) {
    applications = applications.filter(applicationNeedsAction);
    claims = claims.filter(claimNeedsAction);
    founding = founding.filter(foundingNeedsAction);
    events = events.filter((e) => e.status === "pending");
    allOffers = allOffers.filter((o) => o.status === "pending");
    allJobs = allJobs.filter((j) => j.status === "pending");
  }

  const staffAdmin = canAccessAdmin(user.role);
  const businessesTotal = businesses.length;
  const bizPageCount = Math.max(1, Math.ceil(businessesTotal / ADMIN_BUSINESS_PAGE_SIZE));
  if (staffAdmin && businessesTotal > 0 && bizPage > bizPageCount) {
    redirect(buildAdminHubHref({ hubQ, needsActionOnly, bizPage: bizPageCount }));
  }
  const effectiveBizPage = Math.min(bizPage, bizPageCount);
  const businessesPaged = businesses.slice(
    (effectiveBizPage - 1) * ADMIN_BUSINESS_PAGE_SIZE,
    effectiveBizPage * ADMIN_BUSINESS_PAGE_SIZE,
  );
  const attention = computeAttentionCounts({
    claims,
    applications,
    founding,
    pendingNews,
    moderationReviews,
    events,
    allOffers,
    allJobs,
    pendingReviewResponses,
    openReports,
    pendingPosts,
  });
  const applicationsNeedingAction = applications.filter(applicationNeedsAction).length;
  const foundingNeedingAction = founding.filter(foundingNeedsAction).length;
  const claimsNeedingAction = claims.filter(claimNeedsAction).length;
  const pendingEventsCount = events.filter((e) => e.status === "pending").length;

  return (
    <SectionShell
      title="Administration"
      description={`Signed in as ${user.displayName} — ${formatRoleLabel(user.role)}. Manage moderation queues and platform configuration within your permissions.`}
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-3">
          <AdminSubnav user={user} />
          <Link href="/" className="text-sm text-primary hover:underline">
            ← Public site
          </Link>
        </div>
        <SignOutButton />
      </div>

      <HubFilters q={hubQ} needsAction={needsActionOnly} />
      {planPriceError && (
        <p role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
          Enter a valid monthly price in pence (0 or greater) for plan{" "}
          <span className="font-mono">{planPriceCode || "—"}</span>.
        </p>
      )}
      {planPriceSaved && (
        <p role="status" className="mb-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          Membership plan price saved for{" "}
          <span className="font-mono">{planPriceCode || "—"}</span>.
        </p>
      )}
      <AdminHubAttention user={user} counts={attention} />

      {staffAdmin && (
      <Section title="Businesses" count={businessesTotal}>
        {businessesTotal > ADMIN_BUSINESS_PAGE_SIZE && (
          <p className="mb-3 text-xs text-muted-foreground">
            Page {effectiveBizPage} of {bizPageCount} ({businessesTotal} businesses)
          </p>
        )}
        <Table
          headers={["Name", "Owner", "Verification", "Actions"]}
          rows={businessesPaged.map((b) => [
            <>
              {b.name}
              <span className="block text-xs text-muted-foreground">
                {formatTownLabel(b.primaryTownSlug)} · {b.membershipCode}
              </span>
            </>,
            b.ownerUserId ? "Assigned" : "Unclaimed",
            formatVerificationStatus(b.verificationStatus),
            <span key={b.id} className="flex flex-col gap-2 max-w-xs">
              <Link href="/admin/verification" className="text-xs text-primary underline">
                Verification dashboard
              </Link>
              {b.ownerUserId && b.verificationStatus !== "verified" && (
                <form action={verifyBusinessAction.bind(null, b.id)} className="flex flex-col gap-1">
                  <Input
                    name="reason"
                    required
                    minLength={10}
                    placeholder="Recorded approval reason (scheme checks)"
                    aria-label={`Approval reason for ${b.name}`}
                    className="h-8 text-xs"
                  />
                  <Button type="submit" size="sm">
                    Approve via scheme
                  </Button>
                </form>
              )}
              <form
                action={assignBusinessMembershipAction.bind(null, b.id)}
                className="flex flex-wrap items-center gap-2"
              >
                <select
                  name="membershipCode"
                  defaultValue={b.membershipCode}
                  aria-label={`Membership plan for ${b.name}`}
                  className="h-8 rounded-md border px-2 text-xs"
                >
                  {plans.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="outline">
                  Set tier
                </Button>
              </form>
              {b.foundingMember && (
                <p className="text-xs text-muted-foreground">
                  Founding until{" "}
                  {b.foundingPriceProtectedUntil
                    ? new Date(b.foundingPriceProtectedUntil).toLocaleDateString("en-GB")
                    : "—"}
                </p>
              )}
              {b.ownerUserId && (
                <form action={markBusinessVerificationPendingAction.bind(null, b.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Mark pending
                  </Button>
                </form>
              )}
              {(b.verified || b.badgeVerifiedBusiness || b.badgeVerifiedOwner) && (
                <form
                  action={revokeBusinessVerificationAction.bind(null, b.id)}
                  className="flex flex-col gap-1"
                >
                  <Input
                    name="reason"
                    required
                    minLength={10}
                    placeholder="Recorded revocation reason"
                    aria-label={`Revocation reason for ${b.name}`}
                    className="h-8 text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="bg-destructive text-white hover:bg-destructive/90"
                  >
                    Revoke via scheme
                  </Button>
                </form>
              )}
            </span>,
          ])}
        />
        {bizPageCount > 1 && (
          <nav className="mt-4 flex flex-wrap gap-3 text-sm">
            {effectiveBizPage > 1 && (
              <Link
                href={buildAdminHubHref({ hubQ, needsActionOnly, bizPage: effectiveBizPage - 1 })}
                className="text-primary underline"
              >
                ← Previous businesses
              </Link>
            )}
            {effectiveBizPage < bizPageCount && (
              <Link
                href={buildAdminHubHref({ hubQ, needsActionOnly, bizPage: effectiveBizPage + 1 })}
                className="text-primary underline"
              >
                Next businesses →
              </Link>
            )}
          </nav>
        )}
      </Section>
      )}

      {staffAdmin && (
      <Section
        id="claims"
        title="Ownership claims"
        count={claimsNeedingAction}
      >
        {claims.length === 0 ? (
          <p className="text-sm text-muted-foreground">No claims yet.</p>
        ) : (
          <Table
            headers={["Business", "Claimant", "Status", "Evidence", "Actions"]}
            rows={claims.map((c) => {
              const biz = businesses.find((b) => b.id === c.businessId);
              return [
                biz?.name ?? c.businessId,
                `${c.claimantName} · ${c.claimantEmail}`,
                c.status,
                <span key={`${c.id}-ev`} className="max-w-xs text-xs line-clamp-3">
                  {c.evidenceSummary}
                </span>,
                c.status === "pending" || c.status === "info_requested" ? (
                  <span key={c.id} className="flex flex-col gap-2">
                    <span className="flex flex-wrap gap-2">
                      <form action={approveBusinessClaimAction.bind(null, c.id)}>
                        <Button type="submit" size="sm">
                          Approve
                        </Button>
                      </form>
                      <form action={rejectBusinessClaimAction.bind(null, c.id)}>
                        <Button type="submit" size="sm" variant="outline">
                          Reject
                        </Button>
                      </form>
                    </span>
                    <form
                      action={requestBusinessClaimInfoAction.bind(null, c.id)}
                      className="flex gap-2"
                    >
                      <Input
                        name="message"
                        placeholder="Request more info…"
                        aria-label="Request more information"
                        className="h-8"
                      />
                      <Button type="submit" size="sm" variant="secondary">
                        Send
                      </Button>
                    </form>
                  </span>
                ) : (
                  "—"
                ),
              ];
            })}
          />
        )}
      </Section>
      )}

      {staffAdmin && (
      <Section id="applications" title="Business applications" count={applicationsNeedingAction}>
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No applications yet.</p>
        ) : (
          <>
          {applications.length > applicationsNeedingAction && (
            <p className="mb-3 text-xs text-muted-foreground">
              Showing {applications.length} total — {applicationsNeedingAction} need action.
            </p>
          )}
          <Table
            headers={["Business", "Contact", "Status", "Actions"]}
            rows={applications.map((a) => [
              a.businessName,
              `${a.contactName} · ${a.email}`,
              a.status,
              a.status === "pending" || a.status === "info_requested" ? (
                <span className="flex flex-col gap-2">
                  <span className="flex flex-wrap gap-2">
                    <form action={approveBusinessAppAction.bind(null, a.id)}>
                      <Button type="submit" size="sm">
                        Approve
                      </Button>
                    </form>
                    <form action={rejectBusinessAppAction.bind(null, a.id)}>
                      <Button type="submit" size="sm" variant="outline">
                        Reject
                      </Button>
                    </form>
                  </span>
                  <form
                    action={requestBusinessAppInfoAction.bind(null, a.id)}
                    className="flex gap-2"
                  >
                    <Input
                      name="message"
                      placeholder="Request more info…"
                      aria-label="Request more information from applicant"
                      className="h-8"
                    />
                    <Button type="submit" size="sm" variant="secondary">
                      Send
                    </Button>
                  </form>
                </span>
              ) : (
                "—"
              ),
            ])}
          />
          </>
        )}
      </Section>
      )}

      {staffAdmin && (
      <Section title="Leads" count={leads.length}>
        <Table
          headers={["Contact", "Service", "Town", "Status", "Assigned", "Reassign"]}
          rows={leads.map((l) => [
            `${l.contactName} · ${l.contactEmail}`,
            catName(l.serviceCategorySlug),
            formatTownLabel(l.townSlug),
            l.status,
            l.assignedBusinessIds.join(", ") || "—",
            <form key={l.id} action={reassignLeadAction.bind(null, l.id)} className="flex gap-1">
              <Input
                name="businessIds"
                placeholder="biz ids comma-separated"
                aria-label="Reassign lead to business IDs"
                className="h-8 min-w-[12rem]"
              />
              <Button type="submit" size="sm" variant="secondary">
                Save
              </Button>
            </form>,
          ])}
        />
      </Section>
      )}

      <Section title="News moderation" count={pendingNews.length}>
        {pendingNews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending articles.</p>
        ) : (
          <Table
            headers={["Title", "Author", "Status", "Actions"]}
            rows={pendingNews.map((n) => [
              n.title,
              n.authorName,
              n.status,
              <span key={n.id} className="flex gap-2">
                <form action={publishNewsAction.bind(null, n.id)}>
                  <Button type="submit" size="sm">
                    Publish
                  </Button>
                </form>
                <form action={rejectNewsAction.bind(null, n.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>,
            ])}
          />
        )}
      </Section>

      <Section title="All news" count={news.length}>
        <Table
          headers={["Title", "Status", "Published", "Town"]}
          rows={news.map((n) => [
            n.title,
            n.status,
            new Date(n.publishedAt).toLocaleDateString("en-GB"),
            n.townSlug ? formatTownLabel(n.townSlug) : "—",
          ])}
        />
      </Section>

      <Section title="Reviews moderation" count={moderationReviews.length}>
        {moderationReviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews awaiting action.</p>
        ) : (
          <Table
            headers={["Business", "Rating", "Excerpt", "Actions"]}
            rows={moderationReviews.map((r) => [
              businesses.find((b) => b.id === r.businessId)?.name ?? r.businessId,
              String(r.rating),
              r.body.slice(0, 80),
              <span key={r.id} className="flex gap-2">
                <form action={approveReviewAction.bind(null, r.id)}>
                  <Button type="submit" size="sm">
                    Publish
                  </Button>
                </form>
                <form action={rejectReviewAction.bind(null, r.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>,
            ])}
          />
        )}
      </Section>

      <Section title="Events (incl. pending)" count={pendingEventsCount}>
        <Table
          headers={["Title", "When", "Status", "Actions"]}
          rows={events.map((e) => [
            e.title,
            new Date(e.startsAt).toLocaleDateString("en-GB"),
            e.status,
            e.status === "pending" ? (
              <span className="flex flex-wrap gap-2">
                <form action={approveEventAction.bind(null, e.id)}>
                  <Button type="submit" size="sm">
                    Approve
                  </Button>
                </form>
                <form action={rejectEventAction.bind(null, e.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>
            ) : (
              "—"
            ),
          ])}
        />
      </Section>

      <Section
        title="Offers (moderation)"
        count={allOffers.filter((o) => o.status === "pending").length}
      >
        {allOffers.filter((o) => o.status === "pending").length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending offers.</p>
        ) : (
        <Table
          headers={["Title", "Business", "Expires", "Status", "Actions"]}
          rows={allOffers
            .filter((o) => o.status === "pending")
            .map((o) => [
              o.title,
              businesses.find((b) => b.id === o.businessId)?.name ?? o.businessId,
              new Date(o.expiresAt).toLocaleDateString("en-GB"),
              o.status,
              <span key={o.id} className="flex flex-wrap gap-2">
                <form action={approveOfferAction.bind(null, o.id)}>
                  <Button type="submit" size="sm">
                    Approve
                  </Button>
                </form>
                <form action={rejectOfferAction.bind(null, o.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>,
            ])}
        />
        )}
      </Section>

      <Section title="Job vacancies (moderation)" count={allJobs.filter((j) => j.status === "pending").length}>
        {allJobs.filter((j) => j.status === "pending").length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending job listings.</p>
        ) : (
        <Table
          headers={["Title", "Employer", "Closes", "Status", "Actions"]}
          rows={allJobs
            .filter((j) => j.status === "pending" || j.status === "approved")
            .slice(0, 20)
            .map((j) => [
              j.title,
              j.employer,
              new Date(j.closesAt).toLocaleDateString("en-GB"),
              j.status,
              j.status === "pending" ? (
                <span key={j.id} className="flex flex-wrap gap-2">
                  <form action={approveJobAction.bind(null, j.id)}>
                    <Button type="submit" size="sm">
                      Approve
                    </Button>
                  </form>
                  <form action={rejectJobAction.bind(null, j.id)}>
                    <Button type="submit" size="sm" variant="outline">
                      Reject
                    </Button>
                  </form>
                </span>
              ) : (
                "—"
              ),
            ])}
        />
        )}
      </Section>

      <Section title="Review responses (moderation)" count={pendingReviewResponses.length}>
        {pendingReviewResponses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No review responses awaiting publish.</p>
        ) : (
        <Table
          headers={["Rating", "Response", "Actions"]}
          rows={pendingReviewResponses.map((r) => [
            `${r.rating}/5`,
            r.businessResponse ?? "—",
            <span key={r.id} className="flex gap-2">
              <form action={publishReviewResponseAction.bind(null, r.id)}>
                <Button type="submit" size="sm">
                  Publish
                </Button>
              </form>
              <form action={rejectReviewResponseAction.bind(null, r.id)}>
                <Button type="submit" size="sm" variant="outline">
                  Reject
                </Button>
              </form>
            </span>,
          ])}
        />
        )}
      </Section>

      {staffAdmin && (
      <Section id="founding" title="Founding applications" count={foundingNeedingAction}>
        <p className="mb-4 text-sm text-muted-foreground">
          Programme slots:{" "}
          <strong>
            {foundingStats.slotsUsed} / {foundingStats.slotsMax}
          </strong>{" "}
          · Window{" "}
          {foundingStats.recruitmentOpen ? "open" : "closed"} (
          {new Date(foundingStats.windowStartsAt ?? foundingStats.windowEndsAt).toLocaleDateString("en-GB")}{" "}
          – {new Date(foundingStats.windowEndsAt).toLocaleDateString("en-GB")})
        </p>
        <Table
          headers={["Business", "Town", "Email", "Status", "Actions"]}
          rows={founding.map((f) => [
            f.businessName,
            formatTownLabel(f.townSlug),
            f.email,
            f.status,
            f.status === "pending" || f.status === "invited" ? (
              <span key={f.id} className="flex flex-wrap gap-2">
                <form action={acceptFoundingApplicationAction.bind(null, f.id)}>
                  <Button type="submit" size="sm">
                    Accept
                  </Button>
                </form>
                <form action={rejectFoundingApplicationAction.bind(null, f.id)} className="flex gap-1">
                  <Input
                    name="reason"
                    placeholder="Reason (optional)"
                    aria-label="Founding application rejection reason"
                    className="h-8 w-36 text-xs"
                  />
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>
            ) : (
              "—"
            ),
          ])}
        />
      </Section>
      )}

      {staffAdmin && isSuperAdmin(user.role) && (
      <Section title="Membership plans" count={plans.length}>
        <div className="space-y-4">
          {plans.map((p) => (
            <form
              key={p.code}
              action={updatePlanPriceAction.bind(null, p.code)}
              className="flex flex-wrap items-end gap-3 rounded-xl border p-4"
            >
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.description}</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs" htmlFor={`plan-pence-${p.code}`}>
                  Monthly (pence)
                </label>
                <Input
                  id={`plan-pence-${p.code}`}
                  name="pence"
                  type="number"
                  defaultValue={p.priceMonthlyPence}
                  className="w-32"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Current: {formatPlanPrice(p.priceMonthlyPence)}
              </p>
              <Button type="submit" size="sm" variant="secondary">
                Save price
              </Button>
            </form>
          ))}
        </div>
      </Section>
      )}

      <Section title="Community reports" count={openReports.length}>
        {openReports.length === 0 ? (
          <p className="text-sm text-muted-foreground">No open reports.</p>
        ) : (
          <Table
            headers={["Target", "Reason", "When", "Actions"]}
            rows={openReports.map((r) => [
              `${r.targetType} ${r.targetId}`,
              r.reason,
              new Date(r.createdAt).toLocaleString("en-GB"),
              <span key={r.id} className="flex flex-wrap gap-2">
                <form action={resolveCommunityReportAction.bind(null, r.id, "content_removed")}>
                  <Button
                    type="submit"
                    size="sm"
                    className="bg-destructive text-white hover:bg-destructive/90"
                  >
                    Remove content
                  </Button>
                </form>
                <form action={resolveCommunityReportAction.bind(null, r.id, "no_action")}>
                  <Button type="submit" size="sm" variant="outline">
                    Dismiss
                  </Button>
                </form>
              </span>,
            ])}
          />
        )}
      </Section>

      <Section title="Community moderation" count={pendingPosts.length}>
        {pendingPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts awaiting review.</p>
        ) : (
          <Table
            headers={["Title", "Category", "Actions"]}
            rows={pendingPosts.map((p) => [
              p.title,
              p.category,
              <span key={p.id} className="flex flex-wrap gap-2">
                <form action={approveCommunityPostAction.bind(null, p.id)}>
                  <Button type="submit" size="sm">
                    Approve
                  </Button>
                </form>
                <form action={rejectCommunityPostAction.bind(null, p.id)}>
                  <Button type="submit" size="sm" variant="outline">
                    Reject
                  </Button>
                </form>
              </span>,
            ])}
          />
        )}
      </Section>

      <Section title="Geography" count={geoCount}>
        <p className="text-sm text-muted-foreground">
          {geoCount} settlements in the bundled dataset. Admin notes persist in the local
          store.
        </p>
        <Link href="/admin/geography" className="mt-2 inline-block text-sm text-primary hover:underline">
          Manage settlement notes →
        </Link>
      </Section>

      <Section title="Audit log (recent)" count={audit.length}>
        <Table
          headers={["When", "Action", "Entity", "Detail"]}
          rows={audit.map((a) => [
            new Date(a.at).toLocaleString("en-GB"),
            a.action,
            `${a.entity}/${a.entityId}`,
            a.detail ?? "—",
          ])}
        />
      </Section>
    </SectionShell>
  );
}

function Section({
  id,
  title,
  count,
  children,
}: {
  id?: string;
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-20">
      <h2 className="font-heading text-xl font-semibold">
        {title}
        {count !== undefined && (
          <span className="ml-2 text-sm font-normal text-muted-foreground">({count})</span>
        )}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}