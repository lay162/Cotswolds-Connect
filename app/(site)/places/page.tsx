import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Places to Visit" };

const highlights = [
  {
    title: "Bibury & the Coln Valley",
    area: "Gloucestershire",
    body: "Stone cottages, riverside paths, and village tea rooms — pair a visit with member hospitality in nearby villages.",
  },
  {
    title: "Cotswold Way highlights",
    area: "Long-distance trail",
    body: "Plan day sections with links to accommodation, food, and local services listed on the platform.",
  },
  {
    title: "Bourton-on-the-Water",
    area: "Cotswolds",
    body: "Low bridges, the Model Village, and family-friendly walks — an easy base for exploring the northern Cotswolds.",
  },
  {
    title: "Westonbirt Arboretum",
    area: "Near Tetbury",
    body: "Seasonal colour on managed trails; combine with independent shops and cafés in Tetbury and Malmesbury.",
  },
] as const;

export default function PlacesPage() {
  return (
    <SectionShell
      title="Places to Visit"
      description="Walks, viewpoints, and villages across the Cotswolds — with links to local businesses that welcome visitors."
    >
      <ul className="grid gap-6 sm:grid-cols-2">
        {highlights.map((place) => (
          <li key={place.title} className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold">{place.title}</h2>
              <Badge variant="secondary">{place.area}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{place.body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-muted-foreground">
        Exploring a specific town? Browse{" "}
        <Link href="/cotswolds/cirencester" className="text-primary underline">
          Cirencester
        </Link>
        ,{" "}
        <Link href="/cotswolds/stow-on-the-wold" className="text-primary underline">
          Stow-on-the-Wold
        </Link>
        , and other town hubs from the main navigation.
      </p>
    </SectionShell>
  );
}