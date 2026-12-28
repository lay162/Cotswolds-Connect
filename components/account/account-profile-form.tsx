"use client";

import { useActionState } from "react";
import {
  updateAccountProfileAction,
  type AccountProfileResult,
} from "@/app/actions/account";
import { FormFeedback } from "@/components/acquisition/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: AccountProfileResult | null = null;

export function AccountProfileForm({
  displayName,
  townId,
  towns,
  interests,
  selectedInterests,
}: {
  displayName: string;
  townId: string;
  towns: { id: string; name: string; countyName?: string }[];
  interests: { slug: string; label: string }[];
  selectedInterests: string[];
}) {
  const [state, action, pending] = useActionState(updateAccountProfileAction, initial);
  const sorted = [...towns].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">Edit profile</h2>
      <FormFeedback result={state} />
      <div className="space-y-2">
        <Label htmlFor="displayName">Display name</Label>
        <Input id="displayName" name="displayName" defaultValue={displayName} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="townId">Home town or village</Label>
        <select
          id="townId"
          name="townId"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue={townId}
        >
          <option value="">Not set</option>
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
                defaultChecked={selectedInterests.includes(topic.slug)}
                className="size-4 rounded border"
              />
              {topic.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}