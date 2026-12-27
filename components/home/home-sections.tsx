import { DemoBadge } from "@/components/shared/demo-badge";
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
  demoCommunityPosts,
  demoEvents,
  demoFeaturedBusinesses,
  demoNews,
  demoOffers,
  demoPlaces,
} from "@/lib/demo/content";

function DemoCard({
  title,
  meta,
  body,
  href,
}: {
  title: string;
  meta?: string;
  body: string;
  href?: string;
}) {
  return (
    <Card className="h-full rounded-2xl border-border/80 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-heading text-lg leading-snug">{title}</CardTitle>
          <DemoBadge className="shrink-0" />
        </div>
        {meta && (
          <CardDescription className="text-xs uppercase tracking-wide">
            {meta}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{body}</p>
      </CardContent>
      {href && (
        <CardFooter>
          <LinkButton href={href} variant="ghost" size="sm" className="px-0">
            Preview section
          </LinkButton>
        </CardFooter>
      )}
    </Card>
  );
}

export function FeaturedBusinessesSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Featured businesses"
        description="Directory spotlight positions for verified local members."
        href="/business"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Cards below are demonstration listings only.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {demoFeaturedBusinesses.map((b) => (
          <DemoCard
            key={b.id}
            title={b.name}
            meta={`${b.category} · ${b.town} · ${b.membership}`}
            body={b.blurb}
            href="/business"
          />
        ))}
      </div>
    </section>
  );
}

export function LatestNewsSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Latest local news"
        description="Editorial stories from across the Cotswolds — publisher tools in admin (Stage 4)."
        href="/news"
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {demoNews.map((n) => (
          <DemoCard
            key={n.id}
            title={n.title}
            meta={`${n.town} · ${n.published}`}
            body={n.excerpt}
            href="/news"
          />
        ))}
      </div>
    </section>
  );
}

export function EventsSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="What's on"
        description="Markets, festivals, and village happenings near you."
        href="/whats-on"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {demoEvents.map((e) => (
          <DemoCard
            key={e.id}
            title={e.name}
            meta={`${e.where} · ${e.when}`}
            body="Calendar filters and submissions arrive in Stage 3."
            href="/whats-on"
          />
        ))}
      </div>
    </section>
  );
}

export function OffersSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Popular offers"
        description="Member businesses publish promotions with clear expiry and terms."
        href="/offers"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {demoOffers.map((o) => (
          <DemoCard
            key={o.id}
            title={o.title}
            meta={o.business}
            body={o.expires}
            href="/offers"
          />
        ))}
      </div>
    </section>
  );
}

export function CommunitySection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Community"
        description="Neighbourhood conversations, recommendations, and local help."
        href="/community"
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {demoCommunityPosts.map((p) => (
          <DemoCard
            key={p.id}
            title={p.author}
            meta={p.town}
            body={p.snippet}
            href="/community"
          />
        ))}
      </div>
    </section>
  );
}

export function PlacesSection() {
  return (
    <section className="mt-16">
      <SectionHeading
        title="Featured places"
        description="Walks, viewpoints, and villages to explore."
        href="/about"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {demoPlaces.map((p) => (
          <DemoCard
            key={p.id}
            title={p.name}
            meta={p.type}
            body="Curated place guides connect to maps in a later release."
            href="/about"
          />
        ))}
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
            Claim your listing, upgrade when you are ready, and receive genuine
            enquiries from local residents — with transparent shared or exclusive
            lead rules. Membership pricing is admin-configurable; we never
            promise guaranteed leads.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <LinkButton href="/for-businesses" size="lg">
            For businesses
          </LinkButton>
          <LinkButton href="/business" size="lg" variant="outline">
            Browse directory
          </LinkButton>
        </div>
      </div>
    </section>
  );
}