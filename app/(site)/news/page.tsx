import Link from "next/link";
import Image from "next/image";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listNews } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

export const metadata = { title: "Local News" };

export default async function NewsPage() {
  const articles = await listNews();

  return (
    <SectionShell
      title="Local News"
      description="Trusted Cotswolds stories, parish updates, and business features — published through editorial workflows with contributor roles."
    >
      <p className="mb-6 text-sm">
        <Link href="/news/submit" className="text-primary hover:underline">
          Submit a story for editorial review →
        </Link>
      </p>
      {articles.length === 0 ? (
        <EmptyState
          title="No articles yet"
          description="Published news will appear here as editors approve stories from around the region."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((n) => (
            <li key={n.id}>
              <Link
                href={`/news/${n.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
              >
                {n.imageUrl && (
                  <div className="relative h-36 w-full bg-muted">
                    <Image
                      src={n.imageUrl}
                      alt={n.title ? `Illustration for ${n.title}` : "News article"}
                      fill
                      className="object-cover"
                      sizes="33vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-heading text-lg font-semibold leading-snug">{n.title}</h2>
                    {n.isSample && <SampleBadge />}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{n.excerpt}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2 text-xs text-muted-foreground">
                    {n.townSlug && (
                      <Badge variant="secondary">{formatTownLabel(n.townSlug)}</Badge>
                    )}
                    <span>
                      {new Date(n.publishedAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}