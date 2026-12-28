import type { PrivateVerificationDocument } from "../types";

const REQUIRED_FIELDS = ["insurer", "policyholder", "expiry_date"];

export function validateInsuranceCertificate(
  doc: PrivateVerificationDocument,
  context?: { applicantLegalName?: string; tradingName?: string },
): {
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

  const holder = (fields.policyholder || "").toLowerCase();
  const applicant = context?.applicantLegalName?.toLowerCase() ?? "";
  if (holder && applicant && !holder.includes(applicant) && !applicant.includes(holder)) {
    flags.push("policyholder_mismatch");
  }

  const activities = (fields.business_activities || fields.business_name || "").toLowerCase();
  const trading = context?.tradingName?.toLowerCase() ?? "";
  if (
    activities &&
    trading &&
    !activities.includes(trading.slice(0, 6)) &&
    !trading.includes(activities.slice(0, 6))
  ) {
    flags.push("activities_mismatch");
  }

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