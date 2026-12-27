import { readLocalStore } from "@/lib/platform/local/store";
import type { PlatformCommunityPost, PlatformComment } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listCommunityPosts(
  limit?: number,
): Promise<PlatformCommunityPost[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore()
    .communityPosts.filter((p) => p.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getCommunityPost(id: string): Promise<PlatformCommunityPost | null> {
  if (!usesLocalDatabase()) return null;
  const post = readLocalStore().communityPosts.find((p) => p.id === id);
  return post?.status === "approved" ? post : null;
}

export async function listCommentsForPost(postId: string): Promise<PlatformComment[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .comments.filter((c) => c.postId === postId && c.status === "approved");
}

export async function getUserDisplayName(userId: string): Promise<string> {
  if (!usesLocalDatabase()) return "Member";
  const user = readLocalStore().users.find((u) => u.id === userId);
  return user?.displayName ?? "Member";
}