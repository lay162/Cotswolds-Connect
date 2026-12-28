"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateOfferAction } from "@/app/actions/offers";
import type { PlatformOffer } from "@/lib/platform/local/types";
import { formatTownLabel } from "@/lib/format/town";

export function OfferEditForm({
  offer,
  towns,
}: {
  offer: PlatformOffer;
  towns: { slug: string; name: string }[];
}) {
  const expiresLocal = offer.expiresAt.slice(0, 16);

  return (
    <form
      action={updateOfferAction.bind(null, offer.id)}
      className="mt-3 space-y-3 rounded-lg border border-dashed bg-muted/20 p-3"
    >
      <p className="text-xs font-medium text-muted-foreground">Edit pending offer</p>
      <div className="space-y-1">
        <Label htmlFor={`title-${offer.id}`}>Title</Label>
        <Input id={`title-${offer.id}`} name="title" required defaultValue={offer.title} />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`description-${offer.id}`}>Description</Label>
        <Textarea
          id={`description-${offer.id}`}
          name="description"
          required
          rows={3}
          defaultValue={offer.description}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`townSlug-${offer.id}`}>Settlement</Label>
        <select
          id={`townSlug-${offer.id}`}
          name="townSlug"
          required
          defaultValue={offer.townSlug}
          className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
        >
          {towns.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">{formatTownLabel(offer.townSlug)}</p>
      </div>
      <div className="space-y-1">
        <Label htmlFor={`expiresAt-${offer.id}`}>Expires</Label>
        <Input
          id={`expiresAt-${offer.id}`}
          name="expiresAt"
          type="datetime-local"
          required
          defaultValue={expiresLocal}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`redemptionHint-${offer.id}`}>Redemption</Label>
        <Input
          id={`redemptionHint-${offer.id}`}
          name="redemptionHint"
          required
          defaultValue={offer.redemptionHint}
        />
      </div>
      <Button type="submit" size="sm" variant="secondary">
        Save changes
      </Button>
    </form>
  );
}