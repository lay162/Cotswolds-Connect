import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { SampleBadge } from "@/components/shared/sample-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { listCommunityPosts } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";
import { getCurrentUser } from "@/lib/platform/session";
import { LinkButton } from "@/components/ui/link-button";

export const metadata = { title: "Community" };

export default async function CommunityPage() {
  const posts = await listCommunityPosts();
  const user = await getCurrentUser();

  return (
    <SectionShell
      title="Community"
      description="Village discussions, recommendations, lost & found, and local announcements — moderated for quality and safety."
    >
      {user && (
        <div className="mb-8">
          <LinkButton href="/community/new">Start a discussion</LinkButton>
        </div>
      )}
      {posts.length === 0 ? (
        <EmptyState
          title="No discussions yet"
          description="Approved community posts from residents will appear here."
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {posts.map((p) => (
            <li key={p.id}>
              <Link
                href={`/community/${p.id}`}
                className="flex h-full flex-col rounded-2xl border bg-card p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-heading text-lg font-semibold leading-snug">{p.title}</h2>
                  {p.isSample && <SampleBadge />}
                </div>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-4">{p.body}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <Badge variant="secondary">
                    {p.townSlug ? formatTownLabel(p.townSlug) : "Cotswolds"}
                  </Badge>
                  <Badge variant="outline">{p.category.replace("-", " ")}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {p.reactions > 0 ? `${p.reactions} reactions · ` : ""}
                    {new Date(p.createdAt).toLocaleDateString("en-GB")}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}