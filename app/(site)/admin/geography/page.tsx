import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveTownAdminNotesAction } from "@/app/actions/geography";
import {
  geographySettlementCount,
  getTownOverride,
  listTownOverrides,
} from "@/lib/repositories/admin";
import { formatTownLabel } from "@/lib/format/town";
import { COTSWOLDS_LOCATIONS } from "@/lib/data/cotswolds-locations";

export const metadata = { title: "Geography" };

type Props = { searchParams: Promise<{ town?: string }> };

export default async function AdminGeographyPage({ searchParams }: Props) {
  const { town: townSlug = "stow-on-the-wold" } = await searchParams;
  const count = await geographySettlementCount();
  const overrides = await listTownOverrides();
  const current = COTSWOLDS_LOCATIONS.find((l) => l.slug === townSlug);
  const override = await getTownOverride(townSlug);

  return (
    <SectionShell
      title="Geography & settlements"
      description={`${count} settlements in the bundled dataset. Tier and boundary fields are version-controlled in code; admin notes persist in the local store.`}
    >
      <Link href="/admin" className="text-sm text-primary hover:underline">
        ← Admin
      </Link>

      <form className="mt-8 max-w-xl space-y-4" action="/admin/geography">
        <div className="space-y-2">
          <Label htmlFor="town">Settlement slug</Label>
          <div className="flex gap-2">
            <Input id="town" name="town" defaultValue={townSlug} />
            <Button type="submit" variant="secondary">
              Load
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            e.g. stow-on-the-wold, bourton-on-the-water, cirencester
          </p>
        </div>
      </form>

      {current && (
        <div className="mt-10 max-w-2xl space-y-4">
          <h2 className="font-heading text-xl font-semibold">{current.name}</h2>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Geography tier</dt>
              <dd>{current.geographyTier}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">National Landscape</dt>
              <dd>{current.nationalLandscapeStatus ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Boundary confidence</dt>
              <dd>{current.boundaryConfidence ?? "—"}</dd>
            </div>
          </dl>

          <form action={saveTownAdminNotesAction} className="space-y-3 rounded-xl border p-4">
            <input type="hidden" name="townSlug" value={townSlug} />
            <Label htmlFor="adminNotes">Admin notes (saved locally)</Label>
            <Textarea
              id="adminNotes"
              name="adminNotes"
              rows={4}
              defaultValue={override?.adminNotes ?? current.adminNotes ?? ""}
            />
            <Button type="submit">Save notes</Button>
          </form>
        </div>
      )}

      {overrides.length > 0 && (
        <section className="mt-12">
          <h2 className="font-heading font-semibold">Saved overrides</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {overrides.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/admin/geography?town=${o.slug}`}
                  className="text-primary hover:underline"
                >
                  {formatTownLabel(o.slug)}
                </Link>
                <span className="text-muted-foreground">
                  {" "}
                  — updated {new Date(o.updatedAt).toLocaleString("en-GB")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SectionShell>
  );
}