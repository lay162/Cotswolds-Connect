import { TownNav } from "@/components/towns/town-nav";
import type { TownRecord } from "@/lib/data/fallback-geo";

export function TownSectionShell({
  town,
  activeSuffix,
  title,
  description,
  children,
}: {
  town: TownRecord;
  activeSuffix: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {town.countyName ?? "The Cotswolds"}
        {town.districtName ? ` · ${town.districtName}` : ""}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-semibold md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      <div className="mt-8">
        <TownNav townSlug={town.slug} active={activeSuffix} />
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}