"use client";

import { useActionState } from "react";
import { submitResidentSignup, type ActionResult } from "@/app/actions/acquisition";
import { FormFeedback } from "@/components/acquisition/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CONSENT_VERSION } from "@/lib/data/consent";

const initial: ActionResult | null = null;

export function ResidentSignupForm({
  towns,
  interests,
}: {
  towns: { id: string; name: string; countyName?: string }[];
  interests: { slug: string; label: string }[];
}) {
  const [state, action, pending] = useActionState(submitResidentSignup, initial);
  const sorted = [...towns].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <form action={action} className="mx-auto max-w-xl space-y-4 rounded-2xl border bg-card p-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold">Join the community</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Register from anywhere in the Cotswolds — choose your town or village and
          the topics you care about.
        </p>
      </div>
      <FormFeedback result={state} />
      <input type="hidden" name="consentVersion" value={CONSENT_VERSION} />
      <SignupField label="Email" name="email" type="email" required />
      <SignupField label="Display name" name="displayName" required />
      <SignupField label="Password" name="password" type="password" required />
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          autoComplete="new-password"
        />
      </div>
      <p className="text-xs text-muted-foreground">Use at least 10 characters.</p>
      <div className="space-y-2">
        <Label htmlFor="townId">Your town or village</Label>
        <select
          id="townId"
          name="townId"
          required
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue=""
        >
          <option value="">Select location</option>
          {sorted.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
              {t.countyName ? ` (${t.countyName})` : ""}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Interests</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {interests.map((topic) => (
            <label key={topic.slug} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="interestSlugs"
                value={topic.slug}
                className="size-4 rounded border"
              />
              {topic.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="newsletterOptIn" className="mt-1 size-4 rounded border" />
        <span>
          Email me occasional local updates (newsletter). You can unsubscribe at any
          time.
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="acceptPrivacy"
          required
          className="mt-1 size-4 rounded border"
        />
        <span>
          I have read the privacy notice and agree to how Cotswolds Connect processes
          my data for community registration
          {` (consent version ${CONSENT_VERSION}).`}
        </span>
      </label>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Joining…" : "Join Cotswolds Connect"}
      </Button>
    </form>
  );
}

function SignupField({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}