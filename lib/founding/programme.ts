import {
  FOUNDING_PRICE_PROTECTION_MONTHS,
  FOUNDING_PROGRAMME_MAX_SLOTS,
  FOUNDING_RECRUITMENT_WINDOW_DAYS,
} from "@/lib/founding/constants";
import type { FoundingApplication, PlatformStore } from "@/lib/platform/local/types";

export function addCalendarMonths(iso: string, months: number): string {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString();
}

export function foundingWindowBounds(store: Pick<PlatformStore, "foundingWindowStartsAt" | "foundingWindowEndsAt">) {
  let startsAt = store.foundingWindowStartsAt;
  if (!startsAt && store.foundingWindowEndsAt) {
    const end = new Date(store.foundingWindowEndsAt);
    end.setUTCDate(end.getUTCDate() - FOUNDING_RECRUITMENT_WINDOW_DAYS);
    startsAt = end.toISOString();
  }
  return {
    startsAt: startsAt ?? new Date(0).toISOString(),
    endsAt: store.foundingWindowEndsAt,
  };
}

export function isFoundingRecruitmentOpen(
  store: Pick<PlatformStore, "foundingWindowStartsAt" | "foundingWindowEndsAt">,
  nowMs = Date.now(),
): boolean {
  const { startsAt, endsAt } = foundingWindowBounds(store);
  return nowMs >= Date.parse(startsAt) && nowMs <= Date.parse(endsAt);
}

export function countAcceptedFoundingApplications(store: PlatformStore): number {
  return store.foundingApplications.filter((a) => a.status === "accepted").length;
}

export function syncFoundingSlotsUsed(store: PlatformStore): void {
  store.foundingSlotsUsed = countAcceptedFoundingApplications(store);
}

export function assertFoundingAcceptAllowed(
  store: PlatformStore,
  app: FoundingApplication,
  nowMs = Date.now(),
): void {
  if (app.status === "accepted") {
    throw new Error("Application is already accepted");
  }
  if (app.status === "rejected") {
    throw new Error("Application was rejected and cannot be accepted");
  }
  if (!isFoundingRecruitmentOpen(store, nowMs)) {
    throw new Error("The founding recruitment window has closed");
  }
  const accepted = countAcceptedFoundingApplications(store);
  if (accepted >= FOUNDING_PROGRAMME_MAX_SLOTS) {
    throw new Error("All founding programme slots are allocated");
  }
  const email = app.email.trim().toLowerCase();
  const duplicate = store.foundingApplications.some(
    (a) => a.id !== app.id && a.status === "accepted" && a.email.trim().toLowerCase() === email,
  );
  if (duplicate) {
    throw new Error("This contact already has an accepted founding place");
  }
}

export function resolveFoundingBusinessId(
  store: PlatformStore,
  app: FoundingApplication,
): string | undefined {
  if (app.linkedBusinessId) return app.linkedBusinessId;
  const email = app.email.trim().toLowerCase();
  const byEmail = store.businesses.find(
    (b) => b.email?.trim().toLowerCase() === email || b.ownerUserId === store.users.find((u) => u.email.toLowerCase() === email)?.id,
  );
  if (byEmail) return byEmail.id;
  const byName = store.businesses.find(
    (b) => b.name.trim().toLowerCase() === app.businessName.trim().toLowerCase(),
  );
  return byName?.id;
}

export function applyFoundingStatusToBusiness(
  business: { foundingMember?: boolean; foundingAcceptedAt?: string; foundingPriceProtectedUntil?: string; foundingApplicationId?: string },
  app: FoundingApplication,
  acceptedAt: string,
): void {
  business.foundingMember = true;
  business.foundingAcceptedAt = acceptedAt;
  business.foundingPriceProtectedUntil = addCalendarMonths(
    acceptedAt,
    FOUNDING_PRICE_PROTECTION_MONTHS,
  );
  business.foundingApplicationId = app.id;
}