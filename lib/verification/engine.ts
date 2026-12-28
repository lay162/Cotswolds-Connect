import {
  companyNameMatchesListing,
  directorNameMatchesApplicant,
  lookupCompaniesHouse,
} from "./integrations/companies-house";
import {
  findDuplicateDocument,
  processDocumentIntake,
  type DocumentIntake,
} from "./documents/process";
import { STRUCTURE_REQUIREMENTS } from "./structures";
import { insuranceExpectationForCategory } from "./rules/insurance-requirements";
import type {
  BusinessVerificationCase,
  VerificationCheckOutcome,
  VerificationCheckRecord,
} from "./types";
import { createDocumentRecord } from "./evidence-store";
import { createEmptyChecks } from "./types";

function getCheck(caseData: BusinessVerificationCase, checkId: VerificationCheckRecord["checkId"]) {
  const c = caseData.checks.find((x) => x.checkId === checkId);
  if (!c) throw new Error(`Missing check ${checkId}`);
  return c;
}

function setCheck(
  caseData: BusinessVerificationCase,
  checkId: VerificationCheckRecord["checkId"],
  outcome: VerificationCheckOutcome,
  patch: Partial<VerificationCheckRecord> & { note?: string; actorUserId?: string },
) {
  const c = getCheck(caseData, checkId);
  const now = new Date().toISOString();
  c.outcome = outcome;
  c.lastRunAt = now;
  if (patch.confidence !== undefined) c.confidence = patch.confidence;
  if (patch.reason !== undefined) c.reason = patch.reason;
  if (patch.evidenceDocumentIds) c.evidenceDocumentIds = patch.evidenceDocumentIds;
  if (patch.externalLookup) c.externalLookup = patch.externalLookup;
  if (patch.decidedByUserId) c.decidedByUserId = patch.decidedByUserId;
  if (patch.adminOverrideReason) c.adminOverrideReason = patch.adminOverrideReason;
  c.history.push({
    at: now,
    outcome,
    note: patch.note,
    actorUserId: patch.actorUserId,
  });
}

export function createVerificationCase(input: {
  id: string;
  businessId: string;
  applicantUserId: string;
  structure: BusinessVerificationCase["structure"];
  structureOtherDetail?: string;
  companyNumber?: string;
  tradingName: string;
  applicantLegalName: string;
  applicantEmail: string;
  primaryCategorySlug?: string;
}): BusinessVerificationCase {
  const now = new Date().toISOString();
  return {
    ...input,
    checks: createEmptyChecks(),
    documents: [],
    appeals: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function runVerificationEngine(
  caseData: BusinessVerificationCase,
): Promise<BusinessVerificationCase> {
  const now = new Date().toISOString();
  caseData.updatedAt = now;
  const req = STRUCTURE_REQUIREMENTS[caseData.structure];

  if (caseData.structure === "limited_company") {
    if (!caseData.companyNumber?.trim()) {
      setCheck(caseData, "legal_registration", "further_info_required", {
        confidence: 0,
        reason: "Companies House registration number required",
        note: "Missing company number",
      });
      setCheck(caseData, "business_existence", "further_info_required", {
        confidence: 0,
        reason: "Cannot confirm existence without company number",
      });
    } else {
      const lookup = await lookupCompaniesHouse(caseData.companyNumber);
      const ext = {
        provider: lookup.provider,
        requestedAt: lookup.requestedAt,
        completedAt: lookup.completedAt,
        available: lookup.available,
        summary: lookup.company
          ? `${lookup.company.companyName} (${lookup.company.status})`
          : lookup.errorCode ?? "no match",
        providerRef: lookup.company?.companyNumber,
      };

      if (!lookup.available) {
        setCheck(caseData, "legal_registration", "pending_external", {
          confidence: 0,
          reason: "Companies House API unavailable",
          externalLookup: ext,
        });
        setCheck(caseData, "business_existence", "pending_external", {
          confidence: 0,
          externalLookup: ext,
        });
      } else if (!lookup.company) {
        setCheck(caseData, "legal_registration", "rejected", {
          confidence: 0.1,
          reason: "No matching company on the register",
          externalLookup: ext,
        });
        setCheck(caseData, "business_existence", "rejected", {
          confidence: 0.1,
          externalLookup: ext,
        });
      } else if (lookup.company.status !== "active") {
        setCheck(caseData, "legal_registration", "admin_review_required", {
          confidence: 0.4,
          reason: `Company status is ${lookup.company.status}`,
          externalLookup: ext,
        });
        setCheck(caseData, "business_existence", "admin_review_required", {
          confidence: 0.4,
          externalLookup: ext,
        });
      } else {
        const nameMatch = companyNameMatchesListing(
          lookup.company.companyName,
          caseData.tradingName,
        );
        if (nameMatch.match) {
          setCheck(caseData, "business_existence", "auto_verified", {
            confidence: nameMatch.confidence,
            reason: "Active company found on Companies House",
            externalLookup: ext,
          });
          setCheck(caseData, "legal_registration", "auto_verified", {
            confidence: nameMatch.confidence,
            reason: "Registration number and legal name confirmed via register",
            externalLookup: ext,
          });
        } else {
          setCheck(caseData, "business_existence", "admin_review_required", {
            confidence: 0.45,
            reason: "Company exists but trading name differs from registered name",
            externalLookup: ext,
          });
          setCheck(caseData, "legal_registration", "document_checked_not_independent", {
            confidence: 0.7,
            reason: "Register match; trading name needs consistency review",
            externalLookup: ext,
          });
        }

        const dir = directorNameMatchesApplicant(
          lookup.company.directors,
          caseData.applicantLegalName,
        );
        if (dir.exact) {
          setCheck(caseData, "representative_authority", "document_checked_not_independent", {
            confidence: 0.82,
            reason:
              "Applicant matches a published director record — identity must still be confirmed separately",
            note: "Director match is not sole proof of identity",
          });
        } else if (dir.match) {
          setCheck(caseData, "representative_authority", "admin_review_required", {
            confidence: 0.55,
            reason: "Partial director name match — authority needs review",
          });
        } else {
          setCheck(caseData, "representative_authority", "further_info_required", {
            confidence: 0.2,
            reason: "Applicant not listed as director — provide authority evidence",
          });
        }
      }
    }
  } else if (req.tradingEvidenceRequired) {
    const tradingDocs = caseData.documents.filter((d) =>
      ["trading_invoice", "trading_contract", "hmrc_self_assessment", "partnership_agreement"].includes(
        d.documentType,
      ),
    );
    if (tradingDocs.length === 0) {
      setCheck(caseData, "trading_evidence", "further_info_required", {
        confidence: 0,
        reason: "Upload trading or HMRC-style evidence",
      });
      setCheck(caseData, "business_existence", "further_info_required", {
        confidence: 0,
        reason: "Pending trading evidence",
      });
    } else {
      const best = tradingDocs.reduce((a, b) =>
        a.processingConfidence >= b.processingConfidence ? a : b,
      );
      const hasFraud = best.flags.includes("suspected_fraud_signal");
      const outcome: VerificationCheckOutcome = hasFraud
        ? "admin_review_required"
        : best.processingConfidence >= 0.88
          ? "document_checked_not_independent"
          : best.flags.includes("name_mismatch")
            ? "admin_review_required"
            : "document_checked_not_independent";

      setCheck(caseData, "trading_evidence", outcome, {
        confidence: best.processingConfidence,
        reason: hasFraud
          ? "Conflicting document signals — manual review"
          : "Document fields consistent with application (not independent HMRC confirmation)",
        evidenceDocumentIds: [best.id],
      });
      if (outcome === "admin_review_required") {
        setCheck(caseData, "business_existence", "admin_review_required", {
          confidence: best.processingConfidence,
          reason: "Trading evidence under review",
        });
      } else {
        setCheck(caseData, "business_existence", "document_checked_not_independent", {
          confidence: best.processingConfidence,
          reason: "Genuine trading evidence supplied",
          evidenceDocumentIds: [best.id],
        });
      }
    }

    if (caseData.structure === "partnership") {
      const pact = caseData.documents.find((d) => d.documentType === "partnership_agreement");
      if (pact) {
        setCheck(caseData, "legal_registration", "document_checked_not_independent", {
          confidence: pact.processingConfidence,
          reason: "Partnership agreement recorded (not registrar confirmation)",
          evidenceDocumentIds: [pact.id],
        });
      } else {
        setCheck(caseData, "legal_registration", "further_info_required", {
          confidence: 0,
          reason: "Partnership agreement metadata required",
        });
      }
    } else {
      setCheck(caseData, "legal_registration", "not_started", {
        confidence: 0,
        reason: "Not applicable for this structure",
      });
    }
  }

  const identityDocs = caseData.documents.filter((d) => d.documentType === "identity_evidence");
  if (identityDocs.length === 0) {
    setCheck(caseData, "applicant_identity", "further_info_required", {
      confidence: 0,
      reason: "Provide identity evidence metadata (name confirmation)",
    });
  } else {
    const idDoc = identityDocs[0];
    if (idDoc.flags.includes("applicant_name_mismatch")) {
      setCheck(caseData, "applicant_identity", "admin_review_required", {
        confidence: idDoc.processingConfidence,
        reason: "Identity document name mismatch",
        evidenceDocumentIds: [idDoc.id],
      });
    } else {
      setCheck(caseData, "applicant_identity", "document_checked_not_independent", {
        confidence: Math.min(0.85, idDoc.processingConfidence),
        reason: "Identity evidence recorded — not government ID verification",
        evidenceDocumentIds: [idDoc.id],
      });
    }
  }

  if (caseData.structure !== "limited_company") {
    const id = getCheck(caseData, "applicant_identity");
    if (id.outcome === "document_checked_not_independent") {
      setCheck(caseData, "representative_authority", "document_checked_not_independent", {
        confidence: id.confidence,
        reason: "Owner-operator structure — authority linked to identity evidence",
      });
    } else if (id.outcome === "further_info_required") {
      setCheck(caseData, "representative_authority", "further_info_required", {
        confidence: 0,
        reason: "Confirm identity before authority can be assessed",
      });
    }
  }

  const bankDocs = caseData.documents.filter((d) => d.documentType === "bank_statement_excerpt");
  if (bankDocs.length === 0) {
    setCheck(caseData, "bank_account", "not_started", {
      confidence: 0,
      reason: "Optional supporting evidence",
    });
  } else {
    const b = bankDocs[0];
    setCheck(caseData, "bank_account", "document_checked_not_independent", {
      confidence: b.processingConfidence,
      reason: "Bank details captured — open banking not connected locally",
      evidenceDocumentIds: [b.id],
    });
  }

  const insDocs = caseData.documents.filter((d) => d.documentType === "insurance_certificate");
  const insExpect = insuranceExpectationForCategory(caseData.primaryCategorySlug);
  if (insDocs.length === 0) {
    setCheck(caseData, "insurance", "not_started", {
      confidence: 0,
      reason: insExpect.note,
    });
  } else {
    const ins = insDocs.reduce((a, b) =>
      a.uploadedAt >= b.uploadedAt ? a : b,
    );
    if (ins.flags.includes("expired")) {
      setCheck(caseData, "insurance", "expired", {
        confidence: 0,
        reason: "Policy expiry date has passed",
        evidenceDocumentIds: [ins.id],
      });
    } else if (ins.flags.includes("suspected_fraud_signal")) {
      setCheck(caseData, "insurance", "admin_review_required", {
        confidence: ins.processingConfidence,
        reason: "Insurance document flagged for review",
        evidenceDocumentIds: [ins.id],
      });
    } else if (ins.processingConfidence >= 0.9 && !ins.flags.includes("name_mismatch")) {
      setCheck(caseData, "insurance", "document_checked_not_independent", {
        confidence: ins.processingConfidence,
        reason:
          "Certificate validated locally — not independently verified with insurer (Insurance Verified badge needs stronger proof or admin sign-off)",
        evidenceDocumentIds: [ins.id],
      });
    } else {
      setCheck(caseData, "insurance", "admin_review_required", {
        confidence: ins.processingConfidence,
        reason: "Insurance certificate uncertain — administrator review",
        evidenceDocumentIds: [ins.id],
      });
    }
  }

  return caseData;
}

export function ingestDocument(
  caseData: BusinessVerificationCase,
  intake: DocumentIntake,
  documentId: string,
  uploadedByUserId: string,
): { case: BusinessVerificationCase; duplicate: boolean } {
  const processed = processDocumentIntake(intake, {
    tradingName: caseData.tradingName,
    applicantLegalName: caseData.applicantLegalName,
    companyNumber: caseData.companyNumber,
  });
  const dup = findDuplicateDocument(caseData.documents, processed.contentHash);
  if (dup) return { case: caseData, duplicate: true };

  const doc = createDocumentRecord({
    caseId: caseData.id,
    documentId,
    documentType: processed.documentType,
    uploadedByUserId,
    redactedSummary: processed.redactedSummary,
    extractedFields: processed.extractedFields,
    contentHash: processed.contentHash,
    processingConfidence: processed.processingConfidence,
    flags: processed.flags,
  });
  caseData.documents.push(doc);

  if (processed.flags.includes("suspected_fraud_signal")) {
    for (const c of caseData.checks) {
      if (c.outcome === "not_started") continue;
      setCheck(caseData, c.checkId, "admin_review_required", {
        confidence: c.confidence,
        reason: "Conflicting evidence — escalated for administrator review",
        note: "Fraud signal on document",
      });
    }
  }
  return { case: caseData, duplicate: false };
}

export function refreshExpiredInsurance(caseData: BusinessVerificationCase): boolean {
  const ins = getCheck(caseData, "insurance");
  if (ins.outcome !== "document_checked_not_independent" && ins.outcome !== "auto_verified") {
    return false;
  }
  const doc = caseData.documents.find(
    (d) => d.documentType === "insurance_certificate" && ins.evidenceDocumentIds?.includes(d.id),
  );
  const expiry = doc?.extractedFields.expiry_date || doc?.extractedFields.cover_end;
  if (!expiry) return false;
  if (Date.parse(expiry) < Date.now()) {
    setCheck(caseData, "insurance", "expired", {
      confidence: 0,
      reason: "Cover expired — renewal required",
      note: "Automatic expiry",
    });
    return true;
  }
  return false;
}