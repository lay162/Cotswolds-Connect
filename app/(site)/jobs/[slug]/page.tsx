import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/listing/article-detail";
import { getJobBySlug } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  return { title: job?.title ?? "Job" };
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  const closes = new Date(job.closesAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const salaryPart = job.salaryHint ? ` · ${job.salaryHint}` : "";
  const meta = `${job.employer} · ${formatTownLabel(job.townSlug)} · ${job.employmentType}${salaryPart} · Closes ${closes}`;

  const applyParts: string[] = [];
  if (job.applyUrl) applyParts.push(`Apply online: ${job.applyUrl}`);
  if (job.applyEmail) applyParts.push(`Email: ${job.applyEmail}`);
  const applyNote = applyParts.length ? `\n\n${applyParts.join("\n")}` : "";

  return (
    <ArticleDetail
      title={job.title}
      meta={meta}
      body={`${job.description}${applyNote}`}
      backHref="/jobs"
      backLabel="Back to jobs"
    />
  );
}