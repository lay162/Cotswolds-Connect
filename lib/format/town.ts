import { COTSWOLDS_LOCATIONS } from "@/lib/data/cotswolds-locations";

export function formatTownLabel(slug: string): string {
  const loc = COTSWOLDS_LOCATIONS.find((l) => l.slug === slug);
  if (loc) return loc.name;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}