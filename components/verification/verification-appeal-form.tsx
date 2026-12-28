"use client";

import { useTransition } from "react";
import { submitVerificationAppealAction } from "@/app/actions/verification";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function VerificationAppealForm({ caseId }: { caseId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-3 border-t pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          await submitVerificationAppealAction(
            caseId,
            String(fd.get("statement") ?? ""),
            String(fd.get("checkId") ?? "") || undefined,
          );
        });
      }}
    >
      <h3 className="font-medium text-sm">Appeal or add context</h3>
      <p className="text-xs text-muted-foreground">
        Explain what changed or what was misunderstood. An administrator reviews appeals separately
        from the original automated outcome.
      </p>
      <div className="space-y-1">
        <Label htmlFor="checkId">Related check (optional)</Label>
        <input
          id="checkId"
          name="checkId"
          className="h-9 w-full rounded-md border px-2 text-sm"
          placeholder="e.g. business_existence"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="statement">Your statement</Label>
        <Textarea id="statement" name="statement" required minLength={20} rows={4} />
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "Submitting…" : "Submit appeal"}
      </Button>
    </form>
  );
}