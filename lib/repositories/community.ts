import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type {
  CommunityCategory,
  PlatformCommunityPost,
  PlatformComment,
} from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listCommunityPosts(
  limit?: number,
): Promise<PlatformCommunityPost[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.communityPosts
    .filter((p) => p.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getCommunityPost(id: string): Promise<PlatformCommunityPost | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  const post = catalog.communityPosts.find((p) => p.id === id);
  return post?.status === "approved" ? post : null;
}

export async function listCommentsForPost(postId: string): Promise<PlatformComment[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  return catalog.comments.filter(
    (c) => c.postId === postId && c.status === "approved",
  );
}

export async function getUserDisplayName(userId: string): Promise<string> {
  const catalog = readPublicCatalog();
  if (!catalog) return "Member";
  const user = catalog.users.find((u) => u.id === userId);
  return user?.displayName ?? "Member";
}

export async function listPendingCommunityPosts(): Promise<PlatformCommunityPost[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .communityPosts.filter((p) => p.status === "pending")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createCommunityPost(input: {
  authorUserId: string;
  title: string;
  body: string;
  townSlug?: string;
  category: CommunityCategory;
}): Promise<PlatformCommunityPost> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const post: PlatformCommunityPost = {
    id: `post-${Date.now()}`,
    authorUserId: input.authorUserId,
    title: input.title,
    body: input.body,
    townSlug: input.townSlug,
    category: input.category,
    createdAt: new Date().toISOString(),
    status: "pending",
    reactions: 0,
  };
  await updateLocalStore((s) => {
    s.communityPosts.unshift(post);
  });
  await logAudit({
    actorUserId: input.authorUserId,
    action: "community_post_created",
    entity: "community_post",
    entityId: post.id,
  });
  return post;
}

export async function setCommunityPostStatus(
  postId: string,
  status: PlatformCommunityPost["status"],
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const post = s.communityPosts.find((p) => p.id === postId);
    if (post) post.status = status;
  });
  await logAudit({
    actorUserId,
    action: "community_post_status",
    entity: "community_post",
    entityId: postId,
    detail: status,
  });
}

export async function createCommunityComment(input: {
  postId: string;
  authorUserId: string;
  body: string;
}): Promise<PlatformComment> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const post = readLocalStore().communityPosts.find((p) => p.id === input.postId);
  if (!post || post.status !== "approved") {
    throw new Error("Post not found");
  }
  const comment: PlatformComment = {
    id: `cmt-${Date.now()}`,
    postId: input.postId,
    authorUserId: input.authorUserId,
    body: input.body.trim(),
    createdAt: new Date().toISOString(),
    status: "approved",
  };
  await updateLocalStore((s) => {
    s.comments.push(comment);
  });
  await logAudit({
    actorUserId: input.authorUserId,
    action: "community_comment_created",
    entity: "community_comment",
    entityId: comment.id,
  });
  return comment;
}