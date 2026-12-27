"use client";

import { useActionState } from "react";
import {
  submitCommunityPostAction,
  type CommunityPostResult,
} from "@/app/actions/community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CommunityPostForm({
  towns,
}: {
  towns: { slug: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<
    CommunityPostResult | null,
    FormData
  >(submitCommunityPostAction, null);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required maxLength={160} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          name="category"
          required
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue="general"
        >
          <option value="general">General</option>
          <option value="recommendations">Recommendations</option>
          <option value="questions">Questions</option>
          <option value="lost-found">Lost & found</option>
          <option value="notices">Notices</option>
          <option value="help">Help</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="townSlug">Town (optional)</Label>
        <select
          id="townSlug"
          name="townSlug"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue=""
        >
          <option value="">Whole Cotswolds</option>
          {towns.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Message</Label>
        <Textarea id="body" name="body" rows={8} required minLength={20} />
      </div>
      {state && (
        <p
          className={`text-sm ${state.ok ? "text-green-700" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        Submit for moderation
      </Button>
    </form>
  );
}