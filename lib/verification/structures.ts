import type { BusinessStructure, VerificationCheckId } from "./types";

export type StructureRequirements = {
  label: string;
  companyNumberRequired: boolean;
  checksRequiredForBusinessBadge: VerificationCheckId[];
  checksRequiredForOwnerBadge: VerificationCheckId[];
  tradingEvidenceRequired: boolean;
  hmrcEvidenceAccepted: boolean;
};

export const STRUCTURE_REQUIREMENTS: Record<BusinessStructure, StructureRequirements> = {
  limited_company: {
    label: "Limited company (Ltd)",
    companyNumberRequired: true,
    checksRequiredForBusinessBadge: ["business_existence", "legal_registration"],
    checksRequiredForOwnerBadge: ["applicant_identity", "representative_authority"],
    tradingEvidenceRequired: false,
    hmrcEvidenceAccepted: false,
  },
  sole_trader: {
    label: "Sole trader",
    companyNumberRequired: false,
    checksRequiredForBusinessBadge: ["business_existence", "trading_evidence"],
    checksRequiredForOwnerBadge: ["applicant_identity", "representative_authority"],
    tradingEvidenceRequired: true,
    hmrcEvidenceAccepted: true,
  },
  self_employed: {
    label: "Self-employed individual",
    companyNumberRequired: false,
    checksRequiredForBusinessBadge: ["business_existence", "trading_evidence"],
    checksRequiredForOwnerBadge: ["applicant_identity", "representative_authority"],
    tradingEvidenceRequired: true,
    hmrcEvidenceAccepted: true,
  },
  partnership: {
    label: "Partnership",
    companyNumberRequired: false,
    checksRequiredForBusinessBadge: ["business_existence", "legal_registration", "trading_evidence"],
    checksRequiredForOwnerBadge: ["applicant_identity", "representative_authority"],
    tradingEvidenceRequired: true,
    hmrcEvidenceAccepted: true,
  },
  other: {
    label: "Other legitimate business structure",
    companyNumberRequired: false,
    checksRequiredForBusinessBadge: ["business_existence", "trading_evidence"],
    checksRequiredForOwnerBadge: ["applicant_identity", "representative_authority"],
    tradingEvidenceRequired: true,
    hmrcEvidenceAccepted: false,
  },
};