import { SampleBadge } from "@/components/shared/sample-badge";
import { SectionHeading } from "@/components/shared/section-heading";
import { LinkButton } from "@/components/ui/link-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  listCommunityPosts,
  listEvents,
  listJobs,
  listNews,
  listOffers,
  listProperties,
  listPublishedBusinesses,
} from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";
import Link from "next/link";

function ContentCard({
  title,
  meta,
  body,
  href,
  showSample,
}: {
  title: string;
  meta?: string;
  body: string;
  href: string;
  showSample?: boolean;
}) {
  return (
    <Card className="h-full rounded-2xl border-border/80 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-heading text-lg leading-snug">{title}</CardTitle>
          {showSample && <SampleBadge className="shrink-0" />}
        </div>
        {meta && (
          <CardDescription className="text-xs uppercase tracking-wide">
            {meta}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3">{body}</p>
      </CardContent>
      <CardFooter>
        <LinkButton href={href} variant="ghost" size="sm" className="px-0">
          View details
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export async function FeaturedBusinessesSection() {
  const businesses = await listPublishedBusinesses({ featuredOnly: true });
  return (
    <section className="mt-16">
      <SectionHeading
        title="Featured businesses"
        description="Verified members across the Cotswolds directory."
        href="/business"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {businesses.map((b) => (
          <Link key={b.id} href={`/business/${b.slug}`} className="block h-full">
            <ContentCard
              title={b.name}
              meta={`${b.categorySlugs[0] ?? "Local"} · ${formatTownLabel(b.primaryTownSlug)}`}
              body={b.tagline || b.description}
              href={`/business/${b.slug}`}
              showSample={b.isSample}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

export async function LatestNewsSection() {
  const news = await listNews(4);
  return (
    <section className="mt-16">
      <SectionHeading
        title="Latest local news"
        description="Stories and updates from around the region."
        href="/news"
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {news.map((n) => (
          <ContentCard
            key={n.id}
            title={n.title}
            meta={n.townSlug ? formatTownLabel(n.townSlug) : n.category}
            body={n.excerpt}
            href={`/news/${n.slug}`}
            showSample={n.isSample}
          />
        ))}
      </div>
    </section>
  );
}

export async function EventsSection() {
  const events = await listEvents(4);
  return (
    <section className="mt-16">
      <SectionHeading
        title="What's on"
        description="Markets, festivals, and village happenings."
        href="/whats-on"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {events.map((e) => (
          <ContentCard
            key={e.id}
            title={e.title}
            meta={`${formatTownLabel(e.townSlug)} · ${new Date(e.startsAt).toLocaleDateString("en-GB")}`}
            body={e.description}
            href={`/whats-on/${e.slug}`}
            showSample={e.isSample}
          />
        ))}
      </div>
    </section>
  );
}

export async function OffersSection() {
  const offers = await listOffers(4);
  return (
    <section className="mt-16">
      <SectionHeading
        title="Local offers"
        description="Member promotions with clear expiry and terms."
        href="/offers"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {offers.map((o) => (
          <ContentCard
            key={o.id}
            title={o.title}
            meta={formatTownLabel(o.townSlug)}
            body={o.description}
            href={`/offers/${o.slug}`}
            showSample={o.isSample}
          />
        ))}
      </div>
    </section>
  );
}

export async function CommunitySection() {
  const posts = await listCommunityPosts(4);
  return (
    <section className="mt-16">
      <SectionHeading
        title="Community"
        description="Recommendations, questions, and local discussion."
        href="/community"
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {posts.map((p) => (
          <ContentCard
            key={p.id}
            title={p.title}
            meta={p.townSlug ? formatTownLabel(p.townSlug) : "Cotswolds"}
            body={p.body}
            href={`/community/${p.id}`}
            showSample={p.isSample}
          />
        ))}
      </div>
    </section>
  );
}

export async function PropertySection() {
  const properties = await listProperties(4);
  if (!properties.length) return null;
  return (
    <section className="mt-16">
      <SectionHeading
        title="Property"
        description="Sales and rentals from local agents and landlords."
        href="/property"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {properties.map((p) => (
          <ContentCard
            key={p.id}
            title={p.title}
            meta={`${p.listingType === "rent" ? "Rent" : "Sale"} · ${formatTownLabel(p.townSlug)} · ${p.priceLabel}`}
            body={p.description}
            href={`/property/${p.slug}`}
          />
        ))}
      </div>
    </section>
  );
}

export async function JobsSection() {
  const jobs = await listJobs(4);
  if (!jobs.length) return null;
  return (
    <section className="mt-16">
      <SectionHeading
        title="Local jobs"
        description="Vacancies from member employers across the region."
        href="/jobs"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {jobs.map((j) => (
          <ContentCard
            key={j.id}
            title={j.title}
            meta={`${j.employer} · ${formatTownLabel(j.townSlug)}`}
            body={j.description}
            href={`/jobs/${j.slug}`}
          />
        ))}
      </div>
    </section>
  );
}

export async function PlacesSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Places to visit"
        description="Walks, viewpoints, and villages across the Cotswolds."
        href="/places"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <ContentCard
          title="Bibury & the Coln Valley"
          meta="Gloucestershire"
          body="Stone cottages, riverside paths, and village tea rooms — explore member hospitality nearby."
          href="/places"
        />
        <ContentCard
          title="Cotswold Way highlights"
          meta="Long-distance trail"
          body="Plan day sections with links to accommodation, food, and local services on the platform."
          href="/places"
        />
      </div>
    </section>
  );
}

export function BusinessCtaSection() {
  return (
    <section className="mt-16 rounded-3xl bg-muted/60 px-6 py-10 sm:px-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="font-heading text-2xl font-semibold md:text-3xl">
            Grow with Cotswolds Connect
          </h2>
          <p className="mt-2 text-muted-foreground">
            List your business, manage enquiries, publish offers and events, and
            choose a membership plan that fits — pricing is configurable by
            administrators without code changes.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <LinkButton href="/for-businesses" size="lg">
            For businesses
          </LinkButton>
          <LinkButton href="/for-businesses/recruit" size="lg" variant="outline">
            Founding programme
          </LinkButton>
        </div>
      </div>
    </section>
  );
}