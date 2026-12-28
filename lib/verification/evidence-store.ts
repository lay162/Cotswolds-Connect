import type { PrivateVerificationDocument, VerificationDocumentType } from "./types";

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
  return "Local dev retains verification metadata in store.json only. Production requires encrypted object storage, retention policy (default 24 months after case closure), and secure deletion jobs.";
}