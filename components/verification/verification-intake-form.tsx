"use client";

import { useActionState } from "react";
import {
  submitVerificationIntakeAction,
  submitVerificationDocumentAction,
  type VerificationActionResult,
} from "@/app/actions/verification";
import { STRUCTURE_REQUIREMENTS } from "@/lib/verification/structures";
import type { BusinessStructure } from "@/lib/verification/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const structures = Object.entries(STRUCTURE_REQUIREMENTS) as [BusinessStructure, (typeof STRUCTURE_REQUIREMENTS)[BusinessStructure]][];

export function VerificationIntakeForm({
  businessId,
  businessName,
  categorySlug,
  defaultName,
  defaultEmail,
}: {
  businessId: string;
  businessName: string;
  categorySlug?: string;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [state, action, pending] = useActionState<VerificationActionResult | null, FormData>(
    submitVerificationIntakeAction.bind(null, businessId),
    null,
  );

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Automated checks run first. Administrators step in only when evidence conflicts or external
        registers are unavailable. Sensitive files are not uploaded here — provide structured
        document details; production uses private encrypted storage.
      </p>
      {state?.message && (
        <p className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}>{state.message}</p>
      )}
      <input type="hidden" name="primaryCategorySlug" value={categorySlug ?? ""} />
      <div className="space-y-2">
        <Label>Trading name on directory</Label>
        <Input name="tradingName" defaultValue={businessName} required />
      </div>
      <div className="space-y-2">
        <Label>Your legal name</Label>
        <Input name="applicantLegalName" defaultValue={defaultName} required />
      </div>
      <div className="space-y-2">
        <Label>Contact email</Label>
        <Input name="applicantEmail" type="email" defaultValue={defaultEmail} required />
      </div>
      <div className="space-y-2">
        <Label>Business structure</Label>
        <select
          name="structure"
          required
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue="sole_trader"
        >
          {structures.map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label>Companies House number (Ltd only)</Label>
        <Input name="companyNumber" placeholder="8 digits" />
      </div>
      <div className="space-y-2">
        <Label>Other structure detail</Label>
        <Input name="structureOtherDetail" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Running checks…" : "Save & run automated checks"}
      </Button>
    </form>
  );
}

/** Render as sibling — never nest inside the intake form. */
export function VerificationDocumentMetadataSection({ caseId }: { caseId: string }) {
  return <DocumentMetadataForm caseId={caseId} />;
}

function DocumentMetadataForm({ caseId }: { caseId: string }) {
  const [state, action, pending] = useActionState<VerificationActionResult | null, FormData>(
    submitVerificationDocumentAction.bind(null, caseId),
    null,
  );
  return (
    <div className="mt-6 border-t pt-6 space-y-3">
      <h3 className="font-medium">Add evidence (metadata only)</h3>
      <p className="text-xs text-muted-foreground">
        Enter details exactly as shown on your document. We compare names, numbers and dates
        automatically. OCR is not conclusive proof.
      </p>
      {state?.message && (
        <p className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}>{state.message}</p>
      )}
      <form action={action} className="space-y-3">
        <DocumentTypeSelect />
        <Field name="business_name" label="Business / trading name on document" />
        <Field name="legal_name" label="Your name on document" />
        <Field name="company_number" label="Company number (if shown)" />
        <Field name="insurer" label="Insurer (insurance only)" />
        <Field name="policy_number" label="Policy number" />
        <Field name="insurance_type" label="Insurance type (e.g. public liability)" />
        <Field name="business_activities" label="Activities covered" />
        <Field name="cover_start" label="Cover start (YYYY-MM-DD)" />
        <Field name="expiry_date" label="Cover end / expiry (YYYY-MM-DD)" />
        <Field name="account_holder" label="Account holder (bank excerpt)" />
        <Field name="sort_code" label="Sort code (bank)" />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "Processing…" : "Process document"}
        </Button>
      </form>
    </div>
  );
}

function DocumentTypeSelect() {
  return (
    <div className="space-y-2">
      <Label htmlFor="documentType">Document type</Label>
      <select
        id="documentType"
        name="documentType"
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        defaultValue="trading_invoice"
      >
        <option value="identity_evidence">Identity evidence</option>
        <option value="hmrc_self_assessment">HMRC Self Assessment / self-employment</option>
        <option value="trading_invoice">Trading invoice</option>
        <option value="trading_contract">Contract</option>
        <option value="partnership_agreement">Partnership agreement</option>
        <option value="authority_letter">Authority letter</option>
        <option value="bank_statement_excerpt">Bank statement excerpt</option>
        <option value="insurance_certificate">Insurance certificate</option>
        <option value="other">Other</option>
      </select>
    </div>
  );
}

function Field({ name, label }: { name: string; label: string }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} />
    </div>
  );
}