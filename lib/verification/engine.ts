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
import { validateInsuranceCertificate } from "./rules/insurance-certificate";
import { scoreTradingEvidenceBundle } from "./rules/trading-evidence";
import type {
  BusinessVerificationCase,
  VerificationCheckOutcome,
  VerificationCheckRecord,
} from "./types";
import { createDocumentRecord } from "./evidence-store";
import { describeRegisterStatusRisk, isActiveRegisterStatus } from "./register-status";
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
        dataSource: lookup.dataSource,
        httpStatus: lookup.httpStatus,
        registerOutcome: lookup.registerOutcome,
      };
      const independentRegister = lookup.dataSource === "companies_house_api";

      if (
        lookup.errorCode === "service_unavailable" ||
        lookup.errorCode === "auth_failed" ||
        !lookup.available
      ) {
        setCheck(caseData, "legal_registration", "pending_external", {
          confidence: 0,
          reason:
            lookup.errorCode === "auth_failed"
              ? "Companies House API credentials rejected"
              : "Companies House API unavailable",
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
      } else if (!isActiveRegisterStatus(lookup.company.status)) {
        const risk = describeRegisterStatusRisk(lookup.company.status);
        setCheck(caseData, "legal_registration", "admin_review_required", {
          confidence: 0.4,
          reason: `Register shows company ${risk} — cannot auto-confirm`,
          externalLookup: ext,
        });
        setCheck(caseData, "business_existence", "admin_review_required", {
          confidence: 0.4,
          reason: `Register shows company ${risk}`,
          externalLookup: ext,
        });
      } else {
        const nameMatch = companyNameMatchesListing(
          lookup.company.companyName,
          caseData.tradingName,
        );
        const registerReasonIndependent =
          "Registration confirmed via live Companies House API";
        const registerReasonFixture =
          "Local fixture simulation only — not independent register verification";
        if (nameMatch.match) {
          const outcome: VerificationCheckOutcome = independentRegister
            ? "auto_verified"
            : "document_checked_not_independent";
          const reason = independentRegister
            ? registerReasonIndependent
            : registerReasonFixture;
          setCheck(caseData, "business_existence", outcome, {
            confidence: nameMatch.confidence,
            reason,
            externalLookup: ext,
          });
          setCheck(caseData, "legal_registration", outcome, {
            confidence: nameMatch.confidence,
            reason,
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
            reason: independentRegister
              ? "Register confirmed; trading name needs consistency review"
              : registerReasonFixture,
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
            reason: independentRegister
              ? "Applicant matches published director data — identity verified separately"
              : "Fixture director match — not proof of platform user identity",
            note: "Director listing does not alone prove identity",
            externalLookup: ext,
          });
        } else if (dir.match) {
          setCheck(caseData, "representative_authority", "admin_review_required", {
            confidence: 0.55,
            reason: "Partial director name match — authority needs review",
            externalLookup: ext,
          });
        } else {
          setCheck(caseData, "representative_authority", "further_info_required", {
            confidence: 0.2,
            reason: "Applicant not listed as director — provide authority evidence",
            externalLookup: ext,
          });
        }
      }
    }
  } else if (req.tradingEvidenceRequired) {
    const bundle = scoreTradingEvidenceBundle(caseData.documents);
    if (bundle.missingTypes.length > 0 && bundle.bestConfidence === 0) {
      setCheck(caseData, "trading_evidence", "further_info_required", {
        confidence: 0,
        reason:
          "Provide HMRC Self Assessment metadata, a recent invoice, or a contract (UTR/full tax return not required)",
      });
      setCheck(caseData, "business_existence", "further_info_required", {
        confidence: 0,
        reason: "Pending trading evidence",
      });
    } else {
      const hasFraud = bundle.flags.includes("suspected_fraud_signal");
      const outcome: VerificationCheckOutcome = hasFraud
        ? "admin_review_required"
        : bundle.bestConfidence >= 0.88
          ? "document_checked_not_independent"
          : bundle.flags.includes("name_mismatch")
            ? "admin_review_required"
            : bundle.bestConfidence >= 0.75
              ? "document_checked_not_independent"
              : "further_info_required";

      setCheck(caseData, "trading_evidence", outcome, {
        confidence: bundle.bestConfidence,
        reason: hasFraud
          ? "Conflicting document signals — flagged for administrator review (not auto-labelled fraud)"
          : "Evidence checked locally — not independently verified by HMRC",
        evidenceDocumentIds: bundle.documentIds,
      });
      if (outcome === "admin_review_required" || outcome === "further_info_required") {
        setCheck(caseData, "business_existence", outcome, {
          confidence: bundle.bestConfidence,
          reason: "Trading evidence incomplete or under review",
        });
      } else {
        setCheck(caseData, "business_existence", "document_checked_not_independent", {
          confidence: bundle.bestConfidence,
          reason: "Genuine trading evidence bundle recorded",
          evidenceDocumentIds: bundle.documentIds,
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
    const validation = validateInsuranceCertificate(ins, {
      applicantLegalName: caseData.applicantLegalName,
      tradingName: caseData.tradingName,
    });
    for (const f of validation.flags) if (!ins.flags.includes(f)) ins.flags.push(f);

    if (validation.flags.includes("expired")) {
      setCheck(caseData, "insurance", "expired", {
        confidence: 0,
        reason: "Policy expiry date has passed — Insurance Verified badge removed",
        evidenceDocumentIds: [ins.id],
      });
    } else if (!validation.complete) {
      setCheck(caseData, "insurance", "further_info_required", {
        confidence: ins.processingConfidence,
        reason: `Incomplete certificate: missing ${validation.missingFields.join(", ")}`,
        evidenceDocumentIds: [ins.id],
      });
    } else if (
      ins.flags.includes("suspected_fraud_signal") ||
      validation.flags.includes("activities_unclear") ||
      validation.flags.includes("policyholder_mismatch") ||
      validation.flags.includes("activities_mismatch")
    ) {
      setCheck(caseData, "insurance", "admin_review_required", {
        confidence: ins.processingConfidence,
        reason: "Insurance document flagged for administrator review",
        evidenceDocumentIds: [ins.id],
      });
    } else {
      setCheck(caseData, "insurance", "document_checked_not_independent", {
        confidence: ins.processingConfidence,
        reason:
          "Certificate fields checked locally — Insurance Verified requires insurer confirmation or admin approval",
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