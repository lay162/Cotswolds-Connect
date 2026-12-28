import { createHash } from "node:crypto";
import type {
  PrivateVerificationDocument,
  VerificationDocumentType,
} from "../types";

export type DocumentIntake = {
  documentType: VerificationDocumentType;
  fields: Record<string, string>;
};

export type DocumentProcessingResult = {
  documentType: VerificationDocumentType;
  extractedFields: Record<string, string>;
  contentHash: string;
  processingConfidence: number;
  flags: string[];
  redactedSummary: string;
  inconsistencies: string[];
};

function hashContent(documentType: string, fields: Record<string, string>): string {
  const stable = JSON.stringify({ documentType, fields: sortKeys(fields) });
  return createHash("sha256").update(stable).digest("hex");
}

function sortKeys(obj: Record<string, string>): Record<string, string> {
  const keys = Object.keys(obj).sort();
  const out: Record<string, string> = {};
  for (const k of keys) out[k] = obj[k]?.trim() ?? "";
  return out;
}

function redactValue(key: string, value: string): string {
  const lower = key.toLowerCase();
  if (lower.includes("policy") && lower.includes("number")) {
    return value.length > 4 ? `••••${value.slice(-4)}` : "••••";
  }
  if (lower.includes("account") && lower.includes("number")) {
    return value.length > 4 ? `••••${value.slice(-4)}` : "••••";
  }
  return value;
}

/** Local rules-based “extraction” — production would add OCR behind the same interface */
export function processDocumentIntake(
  intake: DocumentIntake,
  expected: {
    tradingName: string;
    applicantLegalName: string;
    companyNumber?: string;
  },
): DocumentProcessingResult {
  const fields = sortKeys(intake.fields);
  for (const sensitive of ["utr", "unique_taxpayer_reference", "tax_return", "ni_number"]) {
    delete fields[sensitive];
  }
  const flags: string[] = [];
  const inconsistencies: string[] = [];
  let confidence = 0.65;

  const tradingOnDoc = fields.trading_name || fields.business_name || fields.company_name;
  if (tradingOnDoc) {
    const tn = tradingOnDoc.toLowerCase();
    const exp = expected.tradingName.toLowerCase();
    if (tn.includes(exp) || exp.includes(tn)) confidence += 0.1;
    else {
      inconsistencies.push("Trading name on document does not match application");
      flags.push("name_mismatch");
      confidence -= 0.25;
    }
  } else {
    flags.push("missing_trading_name");
    confidence -= 0.05;
  }

  const nameOnDoc = fields.policyholder || fields.account_holder || fields.legal_name;
  if (nameOnDoc) {
    const n = nameOnDoc.toLowerCase();
    const exp = expected.applicantLegalName.toLowerCase();
    if (n.includes(exp) || exp.includes(n)) confidence += 0.08;
    else {
      inconsistencies.push("Personal / policyholder name does not match applicant");
      flags.push("applicant_name_mismatch");
    }
  }

  if (expected.companyNumber && fields.company_number) {
    const a = fields.company_number.replace(/\s/g, "");
    const b = expected.companyNumber.replace(/\s/g, "");
    if (a !== b) {
      inconsistencies.push("Company registration number mismatch");
      flags.push("company_number_mismatch");
      confidence -= 0.3;
    } else confidence += 0.12;
  }

  const expiry = fields.expiry_date || fields.cover_end || fields.policy_expiry;
  if (expiry) {
    const t = Date.parse(expiry);
    if (Number.isNaN(t)) {
      flags.push("invalid_date");
    } else if (t < Date.now()) {
      flags.push("expired");
      inconsistencies.push("Document shows expired cover or date");
    } else confidence += 0.05;
  }

  if (flags.includes("name_mismatch") && flags.includes("company_number_mismatch")) {
    flags.push("suspected_fraud_signal");
  }

  confidence = Math.max(0, Math.min(0.92, confidence));

  const redactedParts = Object.entries(fields).map(
    ([k, v]) => `${k}: ${redactValue(k, v)}`,
  );
  return {
    documentType: intake.documentType,
    extractedFields: fields,
    contentHash: hashContent(intake.documentType, fields),
    processingConfidence: confidence,
    flags,
    redactedSummary: `${intake.documentType} — ${redactedParts.slice(0, 6).join("; ")}`,
    inconsistencies,
  };
}

export function findDuplicateDocument(
  existing: PrivateVerificationDocument[],
  contentHash: string,
): PrivateVerificationDocument | undefined {
  return existing.find((d) => d.contentHash === contentHash);
}