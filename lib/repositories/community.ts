import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type {
  CommunityCategory,
  CommunityReport,
  CommunityReportReason,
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

function applyReactionCount(
  posts: PlatformCommunityPost[],
  reactions: { postId: string }[],
  postId: string,
) {
  const post = posts.find((p) => p.id === postId);
  if (!post) return;
  post.reactions = reactions.filter((r) => r.postId === postId).length;
}

export async function getCommunityPostReactionState(
  postId: string,
  userId?: string,
): Promise<{ count: number; reacted: boolean }> {
  const catalog = readPublicCatalog();
  if (!catalog) return { count: 0, reacted: false };
  const post = catalog.communityPosts.find((p) => p.id === postId);
  if (!post || post.status !== "approved") return { count: 0, reacted: false };
  const reactions = catalog.communityPostReactions?.filter((r) => r.postId === postId) ?? [];
  const count = usesLocalDatabase()
    ? reactions.length
    : post.reactions;
  const reacted = userId ? reactions.some((r) => r.userId === userId) : false;
  return { count, reacted };
}

export async function toggleCommunityPostReaction(
  postId: string,
  userId: string,
): Promise<{ reacted: boolean; count: number }> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  let reacted = false;
  let count = 0;
  await updateLocalStore((s) => {
    const post = s.communityPosts.find((p) => p.id === postId && p.status === "approved");
    if (!post) throw new Error("Post not found");
    const idx = s.communityPostReactions.findIndex(
      (r) => r.postId === postId && r.userId === userId,
    );
    if (idx >= 0) {
      s.communityPostReactions.splice(idx, 1);
      reacted = false;
    } else {
      s.communityPostReactions.push({
        postId,
        userId,
        createdAt: new Date().toISOString(),
      });
      reacted = true;
    }
    applyReactionCount(s.communityPosts, s.communityPostReactions, postId);
    count = post.reactions;
  });
  await logAudit({
    actorUserId: userId,
    action: reacted ? "community_reaction_added" : "community_reaction_removed",
    entity: "community_post",
    entityId: postId,
  });
  return { reacted, count };
}

export async function createCommunityReport(input: {
  targetType: "post" | "comment";
  targetId: string;
  reporterUserId: string;
  reason: CommunityReportReason;
  detail?: string;
}): Promise<CommunityReport> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  if (input.targetType === "post") {
    const post = store.communityPosts.find((p) => p.id === input.targetId);
    if (!post || post.status !== "approved") throw new Error("Content not found");
  } else {
    const comment = store.comments.find((c) => c.id === input.targetId);
    if (!comment || comment.status !== "approved") throw new Error("Content not found");
  }

  const report: CommunityReport = {
    id: `crep-${Date.now()}`,
    targetType: input.targetType,
    targetId: input.targetId,
    reporterUserId: input.reporterUserId,
    reason: input.reason,
    detail: input.detail,
    status: "open",
    createdAt: new Date().toISOString(),
  };

  await updateLocalStore((s) => {
    s.communityReports.unshift(report);
    if (input.targetType === "post") {
      const post = s.communityPosts.find((p) => p.id === input.targetId);
      if (post) post.status = "reported";
    } else {
      const comment = s.comments.find((c) => c.id === input.targetId);
      if (comment) comment.status = "reported";
    }
  });
  await logAudit({
    actorUserId: input.reporterUserId,
    action: "community_report_created",
    entity: "community_report",
    entityId: report.id,
    detail: `${input.targetType}:${input.targetId}`,
  });
  return report;
}

export async function listOpenCommunityReports(): Promise<CommunityReport[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .communityReports.filter((r) => r.status === "open")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function resolveCommunityReport(
  reportId: string,
  resolution: "content_removed" | "no_action",
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const report = s.communityReports.find((r) => r.id === reportId);
    if (!report || report.status !== "open") return;
    report.status = "resolved";
    report.resolvedAt = now;
    report.resolvedByUserId = actorUserId;
    report.resolution = resolution;
    if (resolution === "content_removed") {
      if (report.targetType === "post") {
        const post = s.communityPosts.find((p) => p.id === report.targetId);
        if (post) post.status = "reported";
      } else {
        const comment = s.comments.find((c) => c.id === report.targetId);
        if (comment) comment.status = "reported";
      }
    } else if (report.targetType === "post") {
      const post = s.communityPosts.find((p) => p.id === report.targetId);
      if (post && post.status === "reported") post.status = "approved";
    } else {
      const comment = s.comments.find((c) => c.id === report.targetId);
      if (comment && comment.status === "reported") comment.status = "approved";
    }
  });
  await logAudit({
    actorUserId,
    action: "community_report_resolved",
    entity: "community_report",
    entityId: reportId,
    detail: resolution,
  });
}