"use client";

import { useActionState } from "react";
import { submitServiceRequest, type LeadActionResult } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_CONSENT_VERSION } from "@/lib/data/consent";
import Link from "next/link";

export function ServiceRequestForm({
  categories,
  towns,
  defaultTownSlug,
}: {
  categories: { slug: string; name: string }[];
  towns: { slug: string; name: string }[];
  defaultTownSlug?: string;
}) {
  const [state, action, pending] = useActionState<LeadActionResult | null, FormData>(
    submitServiceRequest,
    null,
  );

  return (
    <form action={action} className="mt-8 max-w-xl space-y-4 rounded-2xl border bg-card p-6">
      <input type="hidden" name="consentVersion" value={LEAD_CONSENT_VERSION} />
      {state && (
        <p
          className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="serviceCategorySlug">Service type</Label>
        <select
          id="serviceCategorySlug"
          name="serviceCategorySlug"
          required
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue=""
        >
          <option value="" disabled>
            Select category
          </option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="townSlug">Town / village</Label>
        <select
          id="townSlug"
          name="townSlug"
          required
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue={defaultTownSlug ?? ""}
        >
          {!defaultTownSlug && (
            <option value="" disabled>
              Select location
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
        <Label htmlFor="description">Describe what you need</Label>
        <Textarea id="description" name="description" required rows={5} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contactName">Your name</Label>
          <Input id="contactName" name="contactName" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contactEmail">Email</Label>
          <Input id="contactEmail" name="contactEmail" type="email" required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contactPhone">Phone (optional)</Label>
        <Input id="contactPhone" name="contactPhone" />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="sharedDistribution" className="mt-1 size-4 rounded border" />
        <span>
          Share with up to five eligible member businesses (recommended). Uncheck for
          exclusive routing where available.
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" required className="mt-1 size-4 rounded border" />
        <span>
          I agree to my details being shared with matched businesses per the{" "}
          <Link href="/legal/privacy" className="text-primary underline">
            privacy notice
          </Link>
          .
        </span>
      </label>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Sending…" : "Submit enquiry"}
      </Button>
    </form>
  );
}