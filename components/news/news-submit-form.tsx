"use client";

import { useActionState } from "react";
import { submitNewsAction, type NewsActionResult } from "@/app/actions/news";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function NewsSubmitForm({
  towns,
}: {
  towns: { slug: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<NewsActionResult | null, FormData>(
    submitNewsAction,
    null,
  );

  return (
    <form action={action} className="mt-8 max-w-2xl space-y-4 rounded-2xl border bg-card p-6">
      {state?.message && (
        <p className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`} role="status">
          {state.message}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="title">Headline</Label>
        <Input id="title" name="title" required maxLength={160} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="excerpt">Summary</Label>
        <Textarea id="excerpt" name="excerpt" required rows={2} maxLength={400} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Article body</Label>
        <Textarea id="body" name="body" required rows={10} minLength={40} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" name="category" required placeholder="Community" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="townSlug">Settlement (optional)</Label>
          <select
            id="townSlug"
            name="townSlug"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            defaultValue=""
          >
            <option value="">Cotswolds-wide</option>
            {towns.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="expiresAt">Unpublish after (optional)</Label>
        <Input id="expiresAt" name="expiresAt" type="datetime-local" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Submit for review"}
      </Button>
    </form>
  );
}