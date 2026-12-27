"use client";

import { useActionState } from "react";
import { submitEventAction, type EventActionResult } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function EventSubmitForm({
  towns,
}: {
  towns: { slug: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<
    EventActionResult | null,
    FormData
  >(submitEventAction, null);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">Submit an event</h2>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="townSlug">Town</Label>
        <select
          id="townSlug"
          name="townSlug"
          required
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {towns.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="venue">Venue</Label>
        <Input id="venue" name="venue" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="startsAt">Start date & time</Label>
        <Input id="startsAt" name="startsAt" type="datetime-local" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={5} required />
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
        Save event
      </Button>
    </form>
  );
}