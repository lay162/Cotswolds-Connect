"use client";

import { useActionState } from "react";
import { submitJobAction, type JobActionResult } from "@/app/actions/jobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function JobSubmitForm({
  towns,
  defaultTownSlug,
}: {
  towns: { slug: string; name: string }[];
  defaultTownSlug?: string;
}) {
  const [state, action, pending] = useActionState<JobActionResult | null, FormData>(
    submitJobAction,
    null,
  );

  const defaultClose = new Date();
  defaultClose.setDate(defaultClose.getDate() + 28);
  const closeValue = defaultClose.toISOString().slice(0, 16);

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">New vacancy</h2>
      {state?.message && (
        <p
          className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="title">Job title</Label>
        <Input id="title" name="title" required maxLength={160} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="employmentType">Employment type</Label>
        <Input id="employmentType" name="employmentType" required placeholder="Full-time" />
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
          {!defaultTownSlug && <option value="">Select</option>}
          {towns.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="closesAt">Closes</Label>
        <Input id="closesAt" name="closesAt" type="datetime-local" required defaultValue={closeValue} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="salaryHint">Salary / rate (optional)</Label>
        <Input id="salaryHint" name="salaryHint" maxLength={120} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="applyEmail">Apply email (optional)</Label>
        <Input id="applyEmail" name="applyEmail" type="email" />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Submitting…" : "Submit for approval"}
      </Button>
    </form>
  );
}