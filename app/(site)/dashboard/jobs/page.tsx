import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { JobSubmitForm } from "@/components/jobs/job-submit-form";
import { removeJobAction, updateJobAction } from "@/app/actions/jobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listJobsForBusiness } from "@/lib/repositories/jobs";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { formatTownLabel } from "@/lib/format/town";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Job vacancies" };

export default async function DashboardJobsPage() {
  const user = await getCurrentUser();
  if (!user?.businessId) redirect("/login?next=/dashboard/jobs");

  const [business, jobs] = await Promise.all([
    getBusinessById(user.businessId),
    listJobsForBusiness(user.businessId),
  ]);

  const towns = [...cotswoldsTowns];

  return (
    <SectionShell
      title="Job vacancies"
      description="Submit roles for moderation. Approved vacancies appear on Jobs until the closing date."
    >
      <Link href="/dashboard" className="text-sm text-primary hover:underline">
        ← Dashboard
      </Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <JobSubmitForm towns={towns} defaultTownSlug={business?.primaryTownSlug} />
        <ul className="space-y-4 text-sm">
          {jobs.length === 0 ? (
            <p className="text-muted-foreground">No vacancies yet.</p>
          ) : (
            jobs.map((j) => (
              <li key={j.id} className="rounded-xl border p-4">
                <p className="font-medium">{j.title}</p>
                <p className="text-muted-foreground capitalize">
                  {formatTownLabel(j.townSlug)} · {j.status} · closes{" "}
                  {new Date(j.closesAt).toLocaleDateString("en-GB")}
                </p>
                {j.rejectedReason && (
                  <p className="mt-1 text-destructive">{j.rejectedReason}</p>
                )}
                {j.status === "pending" && (
                  <form action={updateJobAction.bind(null, j.id)} className="mt-3 space-y-2">
                    <Input name="title" defaultValue={j.title} required />
                    <Input name="employmentType" defaultValue={j.employmentType} required />
                    <textarea
                      name="description"
                      defaultValue={j.description}
                      required
                      className="w-full rounded-md border p-2 text-sm"
                      rows={3}
                    />
                    <select
                      name="townSlug"
                      defaultValue={j.townSlug}
                      className="h-9 w-full rounded-md border px-2 text-sm"
                    >
                      {towns.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <Input
                      name="closesAt"
                      type="datetime-local"
                      defaultValue={j.closesAt.slice(0, 16)}
                      required
                    />
                    <Input name="salaryHint" defaultValue={j.salaryHint ?? ""} />
                    <Input name="applyEmail" type="email" defaultValue={j.applyEmail ?? ""} />
                    <Button type="submit" size="sm">
                      Save draft
                    </Button>
                  </form>
                )}
                <form action={removeJobAction.bind(null, j.id)} className="mt-2">
                  <Button type="submit" size="sm" variant="outline">
                    Remove
                  </Button>
                </form>
              </li>
            ))
          )}
        </ul>
      </div>
    </SectionShell>
  );
}