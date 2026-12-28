import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { businessReviewResponseAction } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/platform/session";
import { listPublishedReviewsForBusinessOwner } from "@/lib/repositories/reviews";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Review responses" };

export default async function DashboardReviewsPage() {
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/reviews");

  const reviews = await listPublishedReviewsForBusinessOwner(user.businessId);

  return (
    <SectionShell
      title="Review responses"
      description="Respond to published reviews. Responses are moderated before they appear on your public profile."
    >
      <Link href="/dashboard" className="text-sm text-primary hover:underline">
        ← Dashboard
      </Link>
      <ul className="mt-8 space-y-6 text-sm">
        {reviews.length === 0 ? (
          <EmptyState
            title="No published reviews yet"
            description="When residents leave reviews on your public profile, you can respond here after moderation."
            href="/business"
            actionLabel="View directory"
          />
        ) : (
          reviews.map((r) => (
            <li key={r.id} className="rounded-xl border p-4">
              <p className="font-medium">{r.rating} / 5</p>
              <p className="mt-2 whitespace-pre-wrap">{r.body}</p>
              {r.businessResponse && (
                <p className="mt-3 border-l-2 pl-3 text-muted-foreground">
                  Your response ({r.businessResponseStatus ?? "published"}): {r.businessResponse}
                </p>
              )}
              {(!r.businessResponse || r.businessResponseStatus === "rejected") && (
                <form
                  action={businessReviewResponseAction.bind(null, r.id)}
                  className="mt-4 flex gap-2"
                >
                  <Input
                    name="response"
                    required
                    minLength={4}
                    placeholder="Write a professional reply…"
                    className="flex-1"
                  />
                  <Button type="submit" size="sm">
                    Submit
                  </Button>
                </form>
              )}
              {r.businessResponseStatus === "pending" && (
                <p className="mt-2 text-xs text-muted-foreground">Awaiting moderation</p>
              )}
            </li>
          ))
        )}
      </ul>
    </SectionShell>
  );
}