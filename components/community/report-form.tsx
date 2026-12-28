"use client";

import { useActionState } from "react";
import {
  submitCommunityReportAction,
  type CommunityReportResult,
} from "@/app/actions/community";
import { Button } from "@/components/ui/button";

const REASONS = [
  { value: "spam", label: "Spam or scam" },
  { value: "harassment", label: "Harassment or abuse" },
  { value: "misinformation", label: "Misinformation" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "other", label: "Other" },
] as const;

export function CommunityReportForm({
  targetType,
  targetId,
}: {
  targetType: "post" | "comment";
  targetId: string;
}) {
  const [state, formAction, pending] = useActionState<
    CommunityReportResult | null,
    FormData
  >(submitCommunityReportAction.bind(null, targetType, targetId), null);

  return (
    <details className="mt-4 rounded-lg border border-dashed px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-muted-foreground">
        Report {targetType === "post" ? "this post" : "this comment"}
      </summary>
      <form action={formAction} className="mt-4 space-y-3">
        <div>
          <label className="text-xs font-medium" htmlFor={`reason-${targetId}`}>
            Reason
          </label>
          <select
            id={`reason-${targetId}`}
            name="reason"
            required
            className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            defaultValue="spam"
          >
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium" htmlFor={`detail-${targetId}`}>
            Details (optional)
          </label>
          <textarea
            id={`detail-${targetId}`}
            name="detail"
            maxLength={500}
            rows={2}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        {state?.message && (
          <p
            className={state.ok ? "text-muted-foreground" : "text-destructive"}
            role="status"
          >
            {state.message}
          </p>
        )}
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending ? "Sending…" : "Submit report"}
        </Button>
      </form>
    </details>
  );
}