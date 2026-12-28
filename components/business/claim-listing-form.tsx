"use client";

import { useActionState } from "react";
import {
  submitBusinessClaimAction,
  type ClaimActionResult,
} from "@/app/actions/ownership";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ClaimListingForm({
  businessId,
  businessName,
  defaultEmail,
  defaultName,
}: {
  businessId: string;
  businessName: string;
  defaultEmail?: string;
  defaultName?: string;
}) {
  const [state, action, pending] = useActionState<ClaimActionResult | null, FormData>(
    submitBusinessClaimAction.bind(null, businessId),
    null,
  );

  return (
    <form action={action} className="max-w-xl space-y-4 rounded-2xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        You are claiming <strong className="text-foreground">{businessName}</strong>. Provide
        evidence that you are the owner or an authorised representative. Fraudulent claims are
        audited and may be rejected.
      </p>
      {state?.message && (
        <p
          className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="claimantName">Your name</Label>
        <Input
          id="claimantName"
          name="claimantName"
          required
          defaultValue={defaultName}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="claimantEmail">Business email</Label>
        <Input
          id="claimantEmail"
          name="claimantEmail"
          type="email"
          required
          defaultValue={defaultEmail}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="businessStructure">Business structure</Label>
        <select
          id="businessStructure"
          name="businessStructure"
          required
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue="sole_trader"
        >
          <option value="limited_company">Limited company (Ltd)</option>
          <option value="sole_trader">Sole trader</option>
          <option value="self_employed">Self-employed individual</option>
          <option value="partnership">Partnership</option>
          <option value="other">Other legitimate structure</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="companyNumber">Companies House number (Ltd)</Label>
        <Input id="companyNumber" name="companyNumber" placeholder="Optional for non-Ltd" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Your relationship</Label>
        <select
          id="role"
          name="role"
          required
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue="owner"
        >
          <option value="owner">Owner</option>
          <option value="authorized_rep">Authorised representative</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="evidenceSummary">Ownership evidence</Label>
        <Textarea
          id="evidenceSummary"
          name="evidenceSummary"
          required
          minLength={20}
          rows={5}
          placeholder="Companies House number, domain email, trading address, appointment letter, etc."
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="evidenceUrls">Supporting links (optional)</Label>
        <Textarea
          id="evidenceUrls"
          name="evidenceUrls"
          rows={2}
          placeholder="One URL per line — website, social page, directory proof"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Submit claim for review"}
      </Button>
    </form>
  );
}