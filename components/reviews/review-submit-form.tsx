"use client";

import { useActionState } from "react";
import { submitReviewAction } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReviewSubmitForm({ businessId }: { businessId: string }) {
  const [state, action, pending] = useActionState(submitReviewAction, null);

  return (
    <form action={action} className="mt-6 space-y-3 rounded-xl border p-4 text-sm">
      <input type="hidden" name="businessId" value={businessId} />
      <p className="font-medium">Leave a review</p>
      <p className="text-xs text-muted-foreground">
        One review per account. Reviews are moderated before publication.
      </p>
      <div className="space-y-1">
        <Label htmlFor="rating">Rating</Label>
        <select
          id="rating"
          name="rating"
          required
          className="h-9 rounded-md border border-input bg-background px-2"
          defaultValue="5"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="body">Your experience</Label>
        <Textarea id="body" name="body" required minLength={20} rows={4} />
      </div>
      {state?.message && (
        <p className={state.ok ? "text-primary" : "text-destructive"}>{state.message}</p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        Submit review
      </Button>
    </form>
  );
}