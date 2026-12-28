"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createCommunityComment,
  createCommunityPost,
  setCommunityPostStatus,
} from "@/lib/repositories/community";
import { canModerate, getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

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
  | { ok: false; message: string };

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
    return { ok: false, message: "Check title, category, and message length." };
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
  await setCommunityPostStatus(postId, "approved", user.id);
  revalidatePath("/admin");
  revalidatePath("/community");
}

export async function rejectCommunityPostAction(postId: string) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canModerate(user.role)) throw new Error("Forbidden");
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