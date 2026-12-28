import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug } from "@/lib/data/catalog";
import { listNews } from "@/lib/repositories/news";
import { indexableTownStaticParams } from "@/lib/seo/static-town-params";
import { robotsForSection } from "@/lib/seo/location-pages";

type Props = { params: Promise<{ townSlug: string }> };

export async function generateStaticParams() {
  return indexableTownStaticParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) return {};
  const articles = await listNews();
  const hasContent = articles.some((n) => n.townSlug === townSlug);
  return {
    title: `News in ${town.name}`,
    description: `Local news and stories from ${town.name}.`,
    alternates: { canonical: `/cotswolds/${town.slug}/news` },
    robots: robotsForSection(hasContent),
  };
}

export default async function TownNewsPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();

  const articles = (await listNews()).filter((n) => n.townSlug === townSlug);

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/news"
      title={`News in ${town.name}`}
      description="Stories tagged for this settlement."
    >
      {articles.length === 0 ? (
        <TownEmptyState
          title="No published articles"
          description="When news is published for this town, it will appear here."
          actionHref="/news"
          actionLabel="All local news"
        />
      ) : (
        <ul className="space-y-4">
          {articles.map((n) => (
            <li key={n.id} className="rounded-xl border bg-card p-4">
              <Link
                href={`/news/${n.slug}`}
                className="font-heading font-semibold text-primary hover:underline"
              >
                {n.title}
              </Link>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {n.excerpt}
              </p>
            </li>
          ))}
        </ul>
      )}
    </TownSectionShell>
  );
}