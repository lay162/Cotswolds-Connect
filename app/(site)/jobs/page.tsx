import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listJobs } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

export const metadata = { title: "Jobs" };

export default async function JobsPage() {
  const jobs = await listJobs();

  return (
    <SectionShell
      title="Jobs"
      description="Local roles from Cotswolds employers and member businesses."
    >
      {jobs.length === 0 ? (
        <EmptyState
          title="No vacancies listed"
          description="Approved job posts from member employers will appear here."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {jobs.map((j) => (
            <li key={j.id}>
              <Link
                href={`/jobs/${j.slug}`}
                className="flex h-full flex-col rounded-2xl border bg-card p-4 shadow-sm transition hover:shadow-md"
              >
                <h2 className="font-heading text-lg font-semibold leading-snug">{j.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {j.employer} · {j.employmentType}
                </p>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{j.description}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Badge variant="secondary">{formatTownLabel(j.townSlug)}</Badge>
                  {j.salaryHint && (
                    <span className="text-xs text-muted-foreground">{j.salaryHint}</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}