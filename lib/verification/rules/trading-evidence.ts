import type { PrivateVerificationDocument } from "../types";

const TRADING_DOC_TYPES = new Set([
  "hmrc_self_assessment",
  "trading_invoice",
  "trading_contract",
  "partnership_agreement",
]);

/** Score combined trading evidence for sole trader / self-employed (no UTR required) */
export function scoreTradingEvidenceBundle(
  documents: PrivateVerificationDocument[],
): {
  bestConfidence: number;
  documentIds: string[];
  flags: string[];
  missingTypes: string[];
} {
  const trading = documents.filter((d) => TRADING_DOC_TYPES.has(d.documentType));
  const flags = new Set<string>();
  let bestConfidence = 0;
  const documentIds: string[] = [];

  for (const d of trading) {
    documentIds.push(d.id);
    for (const f of d.flags) flags.add(f);
    if (d.processingConfidence > bestConfidence) bestConfidence = d.processingConfidence;
  }

  const hasHmrc = trading.some((d) => d.documentType === "hmrc_self_assessment");
  const hasInvoice = trading.some((d) => d.documentType === "trading_invoice");
  const hasContract = trading.some((d) => d.documentType === "trading_contract");

  const missingTypes: string[] = [];
  if (!hasHmrc && !hasInvoice && !hasContract) {
    missingTypes.push("invoice_or_hmrc_or_contract");
  }

  if (hasHmrc && hasInvoice) bestConfidence = Math.min(0.92, bestConfidence + 0.06);
  if (hasContract) bestConfidence = Math.min(0.92, bestConfidence + 0.04);

  const bank = documents.find((d) => d.documentType === "bank_statement_excerpt");
  if (bank && !bank.flags.includes("name_mismatch")) {
    bestConfidence = Math.min(0.92, bestConfidence + 0.03);
    documentIds.push(bank.id);
  }

  if (flags.has("suspected_fraud_signal")) {
    return { bestConfidence, documentIds, flags: [...flags], missingTypes };
  }

  return { bestConfidence, documentIds, flags: [...flags], missingTypes };
}