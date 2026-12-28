"use client";

import { useActionState } from "react";
import {
  submitCommunityCommentAction,
  type CommunityCommentResult,
} from "@/app/actions/community";
import { Button } from "@/components/ui/button";

export function CommunityCommentForm({ postId }: { postId: string }) {
  const [state, formAction, pending] = useActionState<
    CommunityCommentResult | null,
    FormData
  >(submitCommunityCommentAction.bind(null, postId), null);

  return (
    <form action={formAction} className="mt-6 space-y-3 rounded-xl border bg-muted/20 p-4">
      <h3 className="font-medium text-sm">Add a comment</h3>
      <label className="sr-only" htmlFor={`comment-${postId}`}>
        Comment
      </label>
      <textarea
        id={`comment-${postId}`}
        name="body"
        required
        minLength={4}
        maxLength={4000}
        rows={4}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        placeholder="Share your thoughts…"
      />
      {state?.message && (
        <p
          className={`text-sm ${state.ok ? "text-muted-foreground" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Posting…" : "Post comment"}
      </Button>
    </form>
  );
}