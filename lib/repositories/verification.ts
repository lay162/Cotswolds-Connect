import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformUser } from "@/lib/platform/local/types";
import { STRUCTURE_REQUIREMENTS } from "@/lib/verification/structures";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertCanAccessVerificationCase } from "@/lib/verification/evidence-access";
import {
  assertNoDuplicateVerificationCases,
  syncAllBusinessBadgesFromVerificationCases,
} from "@/lib/verification/sync-badges";
import {
  createVerificationCase,
  ingestDocument,
  refreshExpiredInsurance,
  runVerificationEngine,
} from "@/lib/verification/engine";
import type { DocumentIntake } from "@/lib/verification/documents/process";
import type {
  BusinessStructure,
  BusinessVerificationCase,
  VerificationCheckId,
  VerificationCheckOutcome,
} from "@/lib/verification/types";


export async function listVerificationCasesForAdmin(): Promise<BusinessVerificationCase[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .verificationCases.slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getVerificationCaseForBusiness(
  businessId: string,
): Promise<BusinessVerificationCase | null> {
  if (!usesLocalDatabase()) return null;
  const cases = readLocalStore().verificationCases.filter((c) => c.businessId === businessId);
  return cases.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null;
}

export async function getVerificationCaseById(id: string): Promise<BusinessVerificationCase | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().verificationCases.find((c) => c.id === id) ?? null;
}

export async function startOrUpdateVerificationIntake(input: {
  businessId: string;
  applicantUserId: string;
  structure: BusinessStructure;
  structureOtherDetail?: string;
  companyNumber?: string;
  tradingName: string;
  applicantLegalName: string;
  applicantEmail: string;
  primaryCategorySlug?: string;
}): Promise<BusinessVerificationCase> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  const business = store.businesses.find((b) => b.id === input.businessId);
  if (!business?.ownerUserId || business.ownerUserId !== input.applicantUserId) {
    throw new Error("Only the linked business owner can start verification");
  }
  const existing = await getVerificationCaseForBusiness(input.businessId);
  let caseData: BusinessVerificationCase;
  if (existing) {
    if (existing.applicantUserId !== input.applicantUserId) {
      throw new Error("A verification case already exists for this business");
    }
    caseData = { ...existing, ...input, updatedAt: new Date().toISOString() };
  } else {
    caseData = createVerificationCase({
      id: `vcase-${Date.now()}`,
      ...input,
    });
  }

  caseData = await runVerificationEngine(caseData);
  await persistCase(caseData, input.applicantUserId, "verification_intake_saved");
  return caseData;
}

export async function addVerificationDocument(input: {
  caseId: string;
  actor: PlatformUser;
  intake: DocumentIntake;
}): Promise<BusinessVerificationCase> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const store = readLocalStore();
  const caseData = store.verificationCases.find((c) => c.id === input.caseId);
  if (!caseData) throw new Error("Verification case not found");
  assertCanAccessVerificationCase(input.actor, caseData);

  const docId = `vdoc-${Date.now()}`;
  const { case: updated, duplicate } = ingestDocument(
    structuredClone(caseData),
    input.intake,
    docId,
    input.actor.id,
  );
  if (duplicate) throw new Error("Duplicate document detected");

  const afterEngine = await runVerificationEngine(updated);
  await persistCase(afterEngine, input.actor.id, "verification_document_added");
  await logAudit({
    actorUserId: input.actor.id,
    action: "verification_evidence_access",
    entity: "verification_case",
    entityId: input.caseId,
    detail: `document:${docId}`,
  });
  return afterEngine;
}

export async function getVerificationCaseForActor(
  caseId: string,
  actor: PlatformUser,
): Promise<BusinessVerificationCase> {
  const c = await getVerificationCaseById(caseId);
  if (!c) throw new Error("Not found");
  assertCanAccessVerificationCase(actor, c);
  refreshExpiredInsurance(c);
  return c;
}

async function persistCase(
  caseData: BusinessVerificationCase,
  actorUserId: string,
  auditAction: string,
) {
  await updateLocalStore((s) => {
    const others = s.verificationCases.filter(
      (c) => c.businessId === caseData.businessId && c.id !== caseData.id,
    );
    if (others.length > 0) {
      throw new Error("Conflicting verification case — one case per business");
    }
    const idx = s.verificationCases.findIndex((c) => c.id === caseData.id);
    if (idx >= 0) s.verificationCases[idx] = caseData;
    else s.verificationCases.push(caseData);
    assertNoDuplicateVerificationCases(s);
    syncAllBusinessBadgesFromVerificationCases(s);
  });
  await logAudit({
    actorUserId,
    action: auditAction,
    entity: "verification_case",
    entityId: caseData.id,
    detail: caseData.businessId,
  });
}

export async function adminSetCheckOutcome(input: {
  caseId: string;
  checkId: VerificationCheckId;
  outcome: VerificationCheckOutcome;
  reason: string;
  actorUserId: string;
  insuranceBadgeGrant?: boolean;
}): Promise<void> {
  if (!usesLocalDatabase()) return;
  const caseData = await getVerificationCaseById(input.caseId);
  if (!caseData) throw new Error("Case not found");
  const actor = readLocalStore().users.find((u) => u.id === input.actorUserId);
  if (!actor) throw new Error("Actor not found");
  assertCanAccessVerificationCase(actor, caseData);
  const check = caseData.checks.find((c) => c.checkId === input.checkId);
  if (!check) throw new Error("Check not found");
  const now = new Date().toISOString();
  check.outcome = input.outcome;
  check.reason = input.reason;
  check.decidedByUserId = input.actorUserId;
  check.adminOverrideReason = input.reason;
  check.lastRunAt = now;
  check.history.push({
    at: now,
    outcome: input.outcome,
    note: input.reason,
    actorUserId: input.actorUserId,
  });
  caseData.updatedAt = now;

  if (input.checkId === "insurance" && input.insuranceBadgeGrant && input.outcome === "auto_verified") {
    check.confidence = 0.95;
  }

  await persistCase(caseData, input.actorUserId, "verification_admin_override");
}

export async function submitVerificationAppeal(input: {
  caseId: string;
  applicantUserId: string;
  checkId?: VerificationCheckId;
  statement: string;
}): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const c = s.verificationCases.find((x) => x.id === input.caseId);
    if (!c) throw new Error("Case not found");
    if (c.applicantUserId !== input.applicantUserId) {
      throw new Error("Not authorised");
    }
    c.appeals.push({
      id: `vappeal-${Date.now()}`,
      caseId: input.caseId,
      checkId: input.checkId,
      submittedByUserId: input.applicantUserId,
      statement: input.statement,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    c.updatedAt = new Date().toISOString();
  });
  await logAudit({
    actorUserId: input.applicantUserId,
    action: "verification_appeal_submitted",
    entity: "verification_case",
    entityId: input.caseId,
  });
}

export async function resolveVerificationAppeal(input: {
  appealId: string;
  caseId: string;
  accept: boolean;
  actorUserId: string;
  note: string;
}): Promise<void> {
  if (!usesLocalDatabase()) return;
  const caseData = await getVerificationCaseById(input.caseId);
  if (!caseData) return;
  const appeal = caseData.appeals.find((a) => a.id === input.appealId);
  if (!appeal) return;
  appeal.status = input.accept ? "accepted" : "rejected";
  appeal.resolvedAt = new Date().toISOString();
  appeal.resolvedByUserId = input.actorUserId;
  appeal.resolutionNote = input.note;
  if (input.accept && appeal.checkId) {
    const check = caseData.checks.find((c) => c.checkId === appeal.checkId);
    if (check) {
      check.outcome = "document_checked_not_independent";
      check.reason = `Appeal accepted: ${input.note}`;
      check.decidedByUserId = input.actorUserId;
    }
  }
  caseData.updatedAt = new Date().toISOString();
  await persistCase(caseData, input.actorUserId, "verification_appeal_resolved");
}

export function listCasesByQueue(
  cases: BusinessVerificationCase[],
  queue:
    | "auto_approved"
    | "external_pending"
    | "human_assist"
    | "failed"
    | "info_required"
    | "insurance_expiring"
    | "expired_revoked",
): BusinessVerificationCase[] {
  const now = Date.now();
  const in30d = now + 30 * 86400000;
  switch (queue) {
    case "auto_approved":
      return cases.filter((c) =>
        c.checks.every((ch) =>
          ["auto_verified", "document_checked_not_independent", "not_started"].includes(
            ch.outcome,
          ),
        ),
      );
    case "external_pending":
      return cases.filter((c) => c.checks.some((ch) => ch.outcome === "pending_external"));
    case "human_assist":
      return cases.filter((c) => c.checks.some((ch) => ch.outcome === "admin_review_required"));
    case "failed":
      return cases.filter((c) => c.checks.some((ch) => ch.outcome === "rejected"));
    case "info_required":
      return cases.filter((c) =>
        c.checks.some((ch) => ch.outcome === "further_info_required"),
      );
    case "insurance_expiring":
      return cases.filter((c) => {
        const ins = c.documents.find((d) => d.documentType === "insurance_certificate");
        const exp = ins?.extractedFields.expiry_date || ins?.extractedFields.cover_end;
        if (!exp) return false;
        const t = Date.parse(exp);
        return t > now && t < in30d;
      });
    case "expired_revoked":
      return cases.filter((c) =>
        c.checks.some((ch) =>
          ["expired", "suspended_revoked"].includes(ch.outcome),
        ),
      );
    default:
      return cases;
  }
}

export async function adminGrantVerificationThroughScheme(input: {
  businessId: string;
  actorUserId: string;
  reason: string;
}): Promise<void> {
  if (!usesLocalDatabase()) return;
  const caseData = await getVerificationCaseForBusiness(input.businessId);
  if (!caseData) {
    throw new Error("Create a verification case before administrator approval");
  }
  const req = STRUCTURE_REQUIREMENTS[caseData.structure];
  const checkIds = [
    ...req.checksRequiredForBusinessBadge,
    ...req.checksRequiredForOwnerBadge,
  ];
  const now = new Date().toISOString();
  for (const checkId of checkIds) {
    const check = caseData.checks.find((c) => c.checkId === checkId);
    if (!check) continue;
    check.outcome = "auto_verified";
    check.confidence = 0.95;
    check.reason = input.reason;
    check.decidedByUserId = input.actorUserId;
    check.adminOverrideReason = input.reason;
    check.lastRunAt = now;
    check.history.push({
      at: now,
      outcome: "auto_verified",
      note: input.reason,
      actorUserId: input.actorUserId,
    });
  }
  caseData.updatedAt = now;
  await persistCase(caseData, input.actorUserId, "verification_admin_grant_scheme");
}

export async function adminRevokeVerificationThroughScheme(input: {
  businessId: string;
  actorUserId: string;
  reason: string;
}): Promise<void> {
  if (!usesLocalDatabase()) return;
  const caseData = await getVerificationCaseForBusiness(input.businessId);
  if (!caseData) {
    throw new Error("No verification case to revoke");
  }
  const now = new Date().toISOString();
  for (const check of caseData.checks) {
    if (check.outcome === "not_started") continue;
    check.outcome = "suspended_revoked";
    check.reason = input.reason;
    check.decidedByUserId = input.actorUserId;
    check.adminOverrideReason = input.reason;
    check.lastRunAt = now;
    check.history.push({
      at: now,
      outcome: "suspended_revoked",
      note: input.reason,
      actorUserId: input.actorUserId,
    });
  }
  caseData.updatedAt = now;
  await persistCase(caseData, input.actorUserId, "verification_admin_revoke_scheme");
}