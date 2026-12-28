import { FOUNDING_PROGRAMME_MAX_SLOTS } from "@/lib/founding/constants";
import {
  countAcceptedFoundingApplications,
  foundingWindowBounds,
  isFoundingRecruitmentOpen,
} from "@/lib/founding/programme";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { MembershipPlan } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listMembershipPlans(): Promise<MembershipPlan[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore()
    .membershipPlans.slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function updateMembershipPlanPrice(
  code: MembershipPlan["code"],
  priceMonthlyPence: number,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const plan = s.membershipPlans.find((p) => p.code === code);
    if (plan) plan.priceMonthlyPence = priceMonthlyPence;
  });
  await logAudit({
    actorUserId,
    action: "plan_price_updated",
    entity: "membership_plan",
    entityId: code,
    detail: String(priceMonthlyPence),
  });
}

export async function getFoundingStats() {
  if (!usesLocalDatabase()) {
    return {
      slotsUsed: 0,
      slotsMax: FOUNDING_PROGRAMME_MAX_SLOTS,
      windowStartsAt: "1970-01-01T00:00:00.000Z",
      windowEndsAt: "1970-01-01T00:00:00.000Z",
      recruitmentOpen: false,
    };
  }
  const s = readLocalStore();
  const bounds = foundingWindowBounds(s);
  return {
    slotsUsed: countAcceptedFoundingApplications(s),
    slotsMax: FOUNDING_PROGRAMME_MAX_SLOTS,
    windowStartsAt: bounds.startsAt,
    windowEndsAt: bounds.endsAt,
    recruitmentOpen: isFoundingRecruitmentOpen(s),
  };
}