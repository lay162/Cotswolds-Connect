/** Legal structure selected at registration / verification intake */
export type BusinessStructure =
  | "limited_company"
  | "sole_trader"
  | "self_employed"
  | "partnership"
  | "other";

export type VerificationCheckId =
  | "business_existence"
  | "legal_registration"
  | "applicant_identity"
  | "representative_authority"
  | "trading_evidence"
  | "bank_account"
  | "insurance";

/** Per-check outcome — never collapsed into a single business-wide status */
export type VerificationCheckOutcome =
  | "not_started"
  | "auto_verified"
  | "document_checked_not_independent"
  | "pending_external"
  | "further_info_required"
  | "admin_review_required"
  | "rejected"
  | "expired"
  | "suspended_revoked";

export type VerificationRegisterDataSource =
  | "companies_house_api"
  | "local_fixture"
  | "unavailable";

export type VerificationExternalLookup = {
  provider: string;
  requestedAt: string;
  completedAt?: string;
  available: boolean;
  summary: string;
  /** Opaque provider payload id — not exposed publicly */
  providerRef?: string;
  dataSource: VerificationRegisterDataSource;
  httpStatus?: number;
  registerOutcome?: "matched" | "not_found" | "invalid" | "error";
};

export type VerificationCheckRecord = {
  checkId: VerificationCheckId;
  outcome: VerificationCheckOutcome;
  /** 0–1 rules-engine confidence; OCR/AI alone cannot exceed 0.85 for badge eligibility */
  confidence: number;
  reason?: string;
  lastRunAt?: string;
  evidenceDocumentIds?: string[];
  externalLookup?: VerificationExternalLookup;
  decidedByUserId?: string;
  adminOverrideReason?: string;
  history: { at: string; outcome: VerificationCheckOutcome; note?: string; actorUserId?: string }[];
};

export type VerificationDocumentType =
  | "companies_house_snapshot"
  | "hmrc_self_assessment"
  | "trading_invoice"
  | "trading_contract"
  | "partnership_agreement"
  | "identity_evidence"
  | "authority_letter"
  | "bank_statement_excerpt"
  | "insurance_certificate"
  | "other";

/** Metadata-only in local JSON — bytes live in private storage abstraction when enabled */
export type PrivateVerificationDocument = {
  id: string;
  caseId: string;
  documentType: VerificationDocumentType;
  /** Opaque private reference — never served as a public URL */
  storageRef: string;
  redactedSummary: string;
  extractedFields: Record<string, string>;
  contentHash: string;
  processingConfidence: number;
  flags: string[];
  uploadedAt: string;
  uploadedByUserId: string;
};

export type VerificationAppealStatus = "pending" | "accepted" | "rejected";

export type VerificationAppeal = {
  id: string;
  caseId: string;
  checkId?: VerificationCheckId;
  submittedByUserId: string;
  statement: string;
  status: VerificationAppealStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedByUserId?: string;
  resolutionNote?: string;
};

export type BusinessVerificationCase = {
  id: string;
  businessId: string;
  applicantUserId: string;
  structure: BusinessStructure;
  structureOtherDetail?: string;
  companyNumber?: string;
  tradingName: string;
  applicantLegalName: string;
  applicantEmail: string;
  primaryCategorySlug?: string;
  checks: VerificationCheckRecord[];
  documents: PrivateVerificationDocument[];
  appeals: VerificationAppeal[];
  createdAt: string;
  updatedAt: string;
};

export const VERIFICATION_CHECK_IDS: VerificationCheckId[] = [
  "business_existence",
  "legal_registration",
  "applicant_identity",
  "representative_authority",
  "trading_evidence",
  "bank_account",
  "insurance",
];

export function createEmptyChecks(): VerificationCheckRecord[] {
  return VERIFICATION_CHECK_IDS.map((checkId) => ({
    checkId,
    outcome: "not_started",
    confidence: 0,
    history: [],
  }));
}