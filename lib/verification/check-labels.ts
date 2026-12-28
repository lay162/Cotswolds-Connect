import type { VerificationCheckId } from "@/lib/verification/types";

/** Display labels only — verification rules unchanged. */
export const VERIFICATION_CHECK_LABELS: Record<VerificationCheckId, string> = {
  business_existence: "Business existence",
  legal_registration: "Legal registration",
  applicant_identity: "Applicant identity",
  representative_authority: "Representative authority",
  trading_evidence: "Trading evidence",
  bank_account: "Bank account",
  insurance: "Insurance",
};

export function formatVerificationCheckLabel(checkId: VerificationCheckId): string {
  return VERIFICATION_CHECK_LABELS[checkId] ?? checkId;
}