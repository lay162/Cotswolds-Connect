import type { PrivateVerificationDocument, VerificationDocumentType } from "./types";

export const EVIDENCE_STORAGE_MODE =
  process.env.VERIFICATION_EVIDENCE_STORAGE === "production"
    ? "production"
    : "local_metadata_only";

export const LOCAL_DEV_EVIDENCE_NOTICE =
  "Local development stores document metadata in store.json only. Production requires encrypted private object storage, virus scanning, and access-controlled download URLs.";

export const PRODUCTION_EVIDENCE_REQUIREMENTS = {
  encryptionAtRest: true,
  accessAudit: true,
  retentionMonths: 24,
  secureDeletion: true,
  noPublicUrls: true,
} as const;

/**
 * Private evidence storage abstraction.
 * Local JSON stores metadata only; binary objects would live in encrypted object storage in production.
 */
export function privateStorageRef(caseId: string, documentId: string): string {
  return `private://verification/${caseId}/${documentId}`;
}

export function createDocumentRecord(input: {
  caseId: string;
  documentId: string;
  documentType: VerificationDocumentType;
  uploadedByUserId: string;
  redactedSummary: string;
  extractedFields: Record<string, string>;
  contentHash: string;
  processingConfidence: number;
  flags: string[];
}): PrivateVerificationDocument {
  const now = new Date().toISOString();
  return {
    id: input.documentId,
    caseId: input.caseId,
    documentType: input.documentType,
    storageRef: privateStorageRef(input.caseId, input.documentId),
    redactedSummary: input.redactedSummary,
    extractedFields: input.extractedFields,
    contentHash: input.contentHash,
    processingConfidence: input.processingConfidence,
    flags: input.flags,
    uploadedAt: now,
    uploadedByUserId: input.uploadedByUserId,
  };
}

/** Production: delete blob + metadata after retention window */
export function retentionNote(): string {
  return `${LOCAL_DEV_EVIDENCE_NOTICE} Retention target: ${PRODUCTION_EVIDENCE_REQUIREMENTS.retentionMonths} months after case closure.`;
}