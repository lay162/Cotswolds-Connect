import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TownEmptyState } from "@/components/towns/empty-state";
import { TownSectionShell } from "@/components/towns/town-section-shell";
import { getTownBySlug, listApprovedBusinesses } from "@/lib/data/catalog";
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
  const businesses = await listApprovedBusinesses(townSlug);
  return {
    title: `Businesses in ${town.name}`,
    description: `Search local businesses in ${town.name} on Cotswolds Connect.`,
    alternates: { canonical: `/cotswolds/${town.slug}/businesses` },
    robots: robotsForSection(businesses.length > 0),
  };
}

export default async function TownBusinessesPage({ params }: Props) {
  const { townSlug } = await params;
  const town = await getTownBySlug(townSlug);
  if (!town) notFound();
  const businesses = await listApprovedBusinesses(townSlug);

  return (
    <TownSectionShell
      town={town}
      activeSuffix="/businesses"
      title={`Businesses in ${town.name}`}
      description="Approved member listings only — we never display invented businesses."
    >
      {businesses.length === 0 ? (
        <TownEmptyState
          title="No approved listings yet"
          description="Businesses appear here after they register anywhere in the Cotswolds, are verified, and approved by administrators."
        />
      ) : (
        <ul className="space-y-3">
          {businesses.map((b) => (
            <li key={b.id} className="rounded-xl border p-4">
              <p className="font-medium">{b.name}</p>
              {b.description && (
                <p className="text-sm text-muted-foreground mt-1">{b.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </TownSectionShell>
  );
}