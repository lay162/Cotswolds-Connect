"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createCommunityComment,
  createCommunityPost,
  createCommunityReport,
  resolveCommunityReport,
  setCommunityPostStatus,
  toggleCommunityPostReaction,
} from "@/lib/repositories/community";
import type { CommunityReportReason } from "@/lib/platform/local/types";
import {
  assertRegionalScopeForCommunityPostId,
  assertRegionalScopeForReportId,
} from "@/lib/admin/scope-guard";
import { canModerate, getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { validationFailure } from "@/lib/form/zod-feedback";

const postSchema = z.object({
  title: z.string().trim().min(4).max(160),
  body: z.string().trim().min(20).max(8000),
  townSlug: z.string().optional(),
  category: z.enum([
    "general",
    "recommendations",
    "questions",
    "notices",
    "help",
    "lost-found",
    "family",
    "events",
    "business-rec",
  ]),
});

export type CommunityPostResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function submitCommunityPostAction(
  _prev: CommunityPostResult | null,
  formData: FormData,
): Promise<CommunityPostResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/community/new");

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    townSlug: formData.get("townSlug") || undefined,
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return validationFailure(parsed.error, "Check title, category, and message length.");
  }

  await createCommunityPost({
    authorUserId: user.id,
    ...parsed.data,
  });
  revalidatePath("/community");
  revalidatePath("/admin");
  return {
    ok: true,
    message: "Post submitted for moderation. It will appear once approved.",
  };
}

export async function approveCommunityPostAction(postId: string) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
  assertRegionalScopeForCommunityPostId(user, postId);
  await setCommunityPostStatus(postId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/community");
}

export async function rejectCommunityPostAction(postId: string) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
  assertRegionalScopeForCommunityPostId(user, postId);
  await setCommunityPostStatus(postId, "reported", user.id);
  revalidatePath("/admin");
}

const commentSchema = z.object({
  body: z.string().trim().min(4).max(4000),
});

export type CommunityCommentResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function submitCommunityCommentAction(
  postId: string,
  _prev: CommunityCommentResult | null,
  formData: FormData,
): Promise<CommunityCommentResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Sign-in is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "Sign in to comment." };
  }

  const parsed = commentSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { ok: false, message: "Comments must be between 4 and 4000 characters." };
  }

  try {
    await createCommunityComment({
      postId,
      authorUserId: user.id,
      body: parsed.data.body,
    });
  } catch {
    return { ok: false, message: "This post is not open for comments." };
  }

  revalidatePath(`/community/${postId}`);
  revalidatePath("/community");
  return { ok: true, message: "Comment posted." };
}

export async function toggleCommunityReactionAction(postId: string) {
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user) return;
  await toggleCommunityPostReaction(postId, user.id);
  revalidatePath(`/community/${postId}`);
  revalidatePath("/community");
}

const reportSchema = z.object({
  reason: z.enum(["spam", "harassment", "misinformation", "inappropriate", "other"]),
  detail: z.string().trim().max(500).optional(),
});

export type CommunityReportResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function submitCommunityReportAction(
  targetType: "post" | "comment",
  targetId: string,
  _prev: CommunityReportResult | null,
  formData: FormData,
): Promise<CommunityReportResult> {
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Reporting is not available in this environment yet." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in to report content." };

  const parsed = reportSchema.safeParse({
    reason: formData.get("reason"),
    detail: formData.get("detail") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: "Choose a valid reason." };
  }

  try {
    await createCommunityReport({
      targetType,
      targetId,
      reporterUserId: user.id,
      reason: parsed.data.reason as CommunityReportReason,
      detail: parsed.data.detail,
    });
  } catch {
    return { ok: false, message: "Could not submit report — content may already be hidden." };
  }

  revalidatePath("/admin");
  revalidatePath("/community");
  if (targetType === "post") revalidatePath(`/community/${targetId}`);
  return {
    ok: true,
    message: "Thank you — moderators will review this report.",
  };
}

export async function resolveCommunityReportAction(
  reportId: string,
  resolution: "content_removed" | "no_action",
) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
  assertRegionalScopeForReportId(user, reportId);
  await resolveCommunityReport(reportId, resolution, user.id);
  revalidatePath("/admin");
  revalidatePath("/community");
}