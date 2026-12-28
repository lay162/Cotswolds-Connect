import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SampleBadge } from "@/components/shared/sample-badge";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { getBusinessBySlug, listCategories } from "@/lib/repositories";
import { listPublishedReviewsForBusiness } from "@/lib/repositories/reviews";
import { ReviewSubmitForm } from "@/components/reviews/review-submit-form";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { formatTownLabel } from "@/lib/format/town";
import { VerificationBadges } from "@/components/verification/verification-badges";
import { FoundingMemberBadge } from "@/components/shared/founding-member-badge";
import { MessageBusinessForm } from "@/components/messages/message-business-form";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  return { title: business?.name ?? "Business" };
}

export default async function BusinessProfilePage({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) notFound();

  const [categories, reviews, user] = await Promise.all([
    listCategories(),
    listPublishedReviewsForBusiness(business.id),
    getCurrentUser(),
  ]);
  const catNames = business.categorySlugs
    .map((s) => categories.find((c) => c.slug === s)?.name ?? s)
    .join(", ");

  return (
    <article className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {business.coverUrl && (
        <div className="relative h-48 sm:h-64 overflow-hidden rounded-3xl bg-muted">
          <Image
            src={business.coverUrl}
            alt={`Cover photo of ${business.name}`}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        </div>
      )}
      <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-3xl font-semibold md:text-4xl">{business.name}</h1>
            {business.isSample && <SampleBadge />}
            <VerificationBadges business={business} />
            {business.foundingMember && (
              <FoundingMemberBadge priceProtectedUntil={business.foundingPriceProtectedUntil} />
            )}
            <Link
              href="/trust/verification"
              className="text-xs text-muted-foreground underline"
            >
              What verification means
            </Link>
          </div>
          <p className="mt-2 text-lg text-muted-foreground">{business.tagline}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {catNames} · {formatTownLabel(business.primaryTownSlug)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/services/request">Request similar service</LinkButton>
          {localDevAuthEnabled() && !business.ownerUserId && (
            <LinkButton href={`/business/${business.slug}/claim`} variant="outline">
              Claim this listing
            </LinkButton>
          )}
        </div>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="text-sm leading-relaxed">
          <p className="whitespace-pre-wrap">{business.description}</p>
        </div>
        <aside className="space-y-4 rounded-2xl border bg-card p-6 text-sm">
          <h2 className="font-heading font-semibold">Contact</h2>
          {business.phone && <p>Phone: {business.phone}</p>}
          {business.email && (
            <p>
              Email:{" "}
              <a href={`mailto:${business.email}`} className="text-primary underline">
                {business.email}
              </a>
            </p>
          )}
          {business.website && (
            <p>
              <a
                href={business.website}
                className="text-primary underline"
                target="_blank"
                rel="noreferrer"
              >
                Website
              </a>
            </p>
          )}
          {business.addressLine && (
            <p>
              {business.addressLine}
              {business.postcode ? `, ${business.postcode}` : ""}
            </p>
          )}
          {business.openingHours && (
            <p className="text-muted-foreground">Hours: {business.openingHours}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Serves:{" "}
            {business.serviceTownSlugs.map((t) => formatTownLabel(t)).join(", ")}
          </p>
        </aside>
      </div>
      {business.galleryUrls.length > 0 && (
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {business.galleryUrls.map((url) => (
            <div key={url} className="relative aspect-video overflow-hidden rounded-xl bg-muted">
              <Image
                src={url}
                alt={`Gallery photo of ${business.name}`}
                fill
                className="object-cover"
                sizes="33vw"
              />
            </div>
          ))}
        </div>
      )}
      {localDevAuthEnabled() && business.ownerUserId && (
        <section className="mt-12 max-w-2xl">
          {!user ? (
            <div className="rounded-2xl border bg-card p-6 text-sm">
              <p className="font-medium">Message this business</p>
              <p className="mt-2 text-muted-foreground">
                <Link href={`/login?next=/business/${business.slug}`} className="text-primary underline">
                  Sign in
                </Link>{" "}
                or{" "}
                <Link href="/join" className="text-primary underline">
                  register
                </Link>{" "}
                to start a conversation.
              </p>
            </div>
          ) : user.businessId === business.id ? null : (
            <MessageBusinessForm businessId={business.id} businessName={business.name} />
          )}
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-heading text-xl font-semibold">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No published reviews yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-xl border p-4 text-sm">
                <p className="font-medium">{r.rating} / 5</p>
                <p className="mt-2 whitespace-pre-wrap">{r.body}</p>
                {r.businessResponse && (
                  <p className="mt-3 border-l-2 pl-3 text-muted-foreground">
                    Business response: {r.businessResponse}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        {localDevAuthEnabled() && user && user.businessId !== business.id && (
          <ReviewSubmitForm businessId={business.id} />
        )}
      </section>

      <p className="mt-10">
        <Link href="/business" className="text-sm text-primary hover:underline">
          ← Back to directory
        </Link>
      </p>
    </article>
  );
}