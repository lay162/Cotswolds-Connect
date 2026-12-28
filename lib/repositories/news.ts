import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { NewsStatus, PlatformNews } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

function isPublished(news: PlatformNews): boolean {
  if (news.status !== "published") return false;
  if (news.expiresAt && new Date(news.expiresAt).getTime() <= Date.now()) return false;
  return true;
}

export async function listNews(limit?: number): Promise<PlatformNews[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = catalog.news
    .filter(isPublished)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function getNewsBySlug(slug: string): Promise<PlatformNews | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  const article = catalog.news.find((n) => n.slug === slug);
  if (!article || !isPublished(article)) return null;
  return article;
}

export async function listAllNews(): Promise<PlatformNews[]> {
  if (!usesLocalDatabase()) return listNews();
  return readLocalStore()
    .news.slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listNewsByStatus(status: NewsStatus): Promise<PlatformNews[]> {
  return (await listAllNews()).filter((n) => n.status === status);
}

export async function createNewsSubmission(input: {
  title: string;
  excerpt: string;
  body: string;
  category: string;
  townSlug?: string;
  authorUserId: string;
  authorName: string;
  expiresAt?: string;
}): Promise<PlatformNews> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const now = new Date().toISOString();
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 48);
  const article: PlatformNews = {
    id: `news-${Date.now()}`,
    slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
    title: input.title,
    excerpt: input.excerpt,
    body: input.body,
    category: input.category,
    townSlug: input.townSlug,
    featured: false,
    publishedAt: now,
    authorName: input.authorName,
    authorUserId: input.authorUserId,
    status: "pending",
    expiresAt: input.expiresAt,
    createdAt: now,
    updatedAt: now,
  };
  await updateLocalStore((s) => {
    s.news.unshift(article);
  });
  await logAudit({
    actorUserId: input.authorUserId,
    action: "news_submitted",
    entity: "news",
    entityId: article.id,
  });
  return article;
}

export async function updateNewsDraft(
  newsId: string,
  patch: Partial<
    Pick<PlatformNews, "title" | "excerpt" | "body" | "category" | "townSlug" | "expiresAt">
  >,
  actorUserId: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const n = s.news.find((x) => x.id === newsId);
    if (!n || (n.status !== "pending" && n.status !== "draft")) return;
    if (n.authorUserId && n.authorUserId !== actorUserId) {
      throw new Error("Not authorised");
    }
    Object.assign(n, patch, { updatedAt: new Date().toISOString() });
  });
}

export async function setNewsStatus(
  newsId: string,
  status: NewsStatus,
  actorUserId?: string,
  opts?: { rejectedReason?: string; publishAt?: string },
): Promise<void> {
  if (!usesLocalDatabase()) return;
  const now = new Date().toISOString();
  await updateLocalStore((s) => {
    const n = s.news.find((x) => x.id === newsId);
    if (!n) return;
    n.status = status;
    n.updatedAt = now;
    if (status === "published") {
      n.publishedAt = opts?.publishAt ?? now;
    }
    if (status === "rejected") n.rejectedReason = opts?.rejectedReason;
  });
  await logAudit({
    actorUserId,
    action: `news_${status}`,
    entity: "news",
    entityId: newsId,
    detail: opts?.rejectedReason,
  });
}