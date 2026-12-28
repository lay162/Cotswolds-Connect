"use client";

import { useActionState } from "react";
import { submitOfferAction, type OfferActionResult } from "@/app/actions/offers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function OfferSubmitForm({
  towns,
  defaultTownSlug,
}: {
  towns: { slug: string; name: string }[];
  defaultTownSlug?: string;
}) {
  const [state, action, pending] = useActionState<OfferActionResult | null, FormData>(
    submitOfferAction,
    null,
  );

  const defaultExpiry = new Date();
  defaultExpiry.setDate(defaultExpiry.getDate() + 30);
  const expiryValue = defaultExpiry.toISOString().slice(0, 16);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">New offer</h2>
      {state?.message && (
        <p
          className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required maxLength={160} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" required rows={4} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="townSlug">Settlement</Label>
        <select
          id="townSlug"
          name="townSlug"
          required
          defaultValue={defaultTownSlug ?? ""}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {!defaultTownSlug && (
            <option value="" disabled>
              Select
            </option>
          )}
          {towns.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="expiresAt">Expires</Label>
        <Input
          id="expiresAt"
          name="expiresAt"
          type="datetime-local"
          required
          defaultValue={expiryValue}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="redemptionHint">How to redeem</Label>
        <Input id="redemptionHint" name="redemptionHint" required maxLength={500} />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Submit for approval"}
      </Button>
    </form>
  );
}