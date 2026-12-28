import Link from "next/link";
import { notFound } from "next/navigation";
import { CommunityCommentForm } from "@/components/community/comment-form";
import { CommunityReactionButton } from "@/components/community/reaction-button";
import { CommunityReportForm } from "@/components/community/report-form";
import { SampleBadge } from "@/components/shared/sample-badge";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { Badge } from "@/components/ui/badge";
import {
  getCommunityPost,
  getCommunityPostReactionState,
  getUserDisplayName,
  listCommentsForPost,
} from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const post = await getCommunityPost(id);
  return { title: post?.title ?? "Community post" };
}

export default async function CommunityPostPage({ params }: Props) {
  const { id } = await params;
  const post = await getCommunityPost(id);
  if (!post) notFound();

  const user = await getCurrentUser();
  const reaction = await getCommunityPostReactionState(post.id, user?.id);
  const comments = await listCommentsForPost(post.id);
  const authorName = await getUserDisplayName(post.authorUserId);
  const commentAuthors = await Promise.all(
    comments.map((c) => getUserDisplayName(c.authorUserId)),
  );

  const metaDate = new Date(post.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{post.title}</h1>
        {post.isSample && <SampleBadge />}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge variant="secondary">
          {post.townSlug ? formatTownLabel(post.townSlug) : "Cotswolds"}
        </Badge>
        <Badge variant="outline">{post.category.replace("-", " ")}</Badge>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {authorName} · {metaDate}
      </p>
      <div className="mt-8 whitespace-pre-wrap text-base leading-relaxed">{post.body}</div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <CommunityReactionButton
          postId={post.id}
          initialCount={reaction.count}
          initialReacted={reaction.reacted}
          canReact={localDevAuthEnabled() && Boolean(user)}
        />
      </div>
      {localDevAuthEnabled() && user && (
        <CommunityReportForm targetType="post" targetId={post.id} />
      )}

      <section className="mt-12">
        <h2 className="font-heading text-xl font-semibold">
          Comments {comments.length > 0 ? `(${comments.length})` : ""}
        </h2>
        {comments.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No comments on this post yet.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {comments.map((c, i) => (
              <li key={c.id} className="rounded-xl border bg-card p-4 text-sm">
                <p className="font-medium">{commentAuthors[i]}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(c.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{c.body}</p>
                {localDevAuthEnabled() && user && (
                  <CommunityReportForm targetType="comment" targetId={c.id} />
                )}
              </li>
            ))}
          </ul>
        )}
        {localDevAuthEnabled() && <CommunityCommentForm postId={post.id} />}
      </section>

      <p className="mt-10">
        <Link href="/community" className="text-sm text-primary hover:underline">
          ← Back to community
        </Link>
      </p>
    </article>
  );
}