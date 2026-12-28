import type { PrivateVerificationDocument } from "../types";

const REQUIRED_FIELDS = ["insurer", "policyholder", "expiry_date"];

export function validateInsuranceCertificate(doc: PrivateVerificationDocument): {
  complete: boolean;
  missingFields: string[];
  flags: string[];
} {
  const fields = doc.extractedFields;
  const missingFields = REQUIRED_FIELDS.filter((k) => !fields[k]?.trim());
  const flags = [...doc.flags];

  const policyType = fields.insurance_type?.trim() || fields.policy_type?.trim();
  if (!policyType) {
    missingFields.push("insurance_type");
  }
  if (!fields.business_activities?.trim() && !fields.business_name?.trim()) {
    flags.push("activities_unclear");
  }

  const expiry = fields.expiry_date || fields.cover_end;
  if (expiry && Date.parse(expiry) < Date.now()) flags.push("expired");

  return {
    complete: missingFields.length === 0,
    missingFields,
    flags,
  };
}

/** Future: `insurerVerificationProvider` hook returns auto_verified when insurer API confirms */
export type InsurerVerificationHook = {
  provider: string;
  verify: (doc: PrivateVerificationDocument) => Promise<{
    outcome: "auto_verified" | "admin_review_required";
    summary: string;
  } | null>;
};

export const insurerVerificationHooks: InsurerVerificationHook[] = [];