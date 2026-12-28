import type { PlatformEvent, PlatformOffer } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export function isOfferPubliclyActive(offer: PlatformOffer, nowMs = Date.now()): boolean {
  if (offer.status !== "approved") return false;
  if (!usesLocalDatabase()) return true;
  return new Date(offer.expiresAt).getTime() >= nowMs;
}

export function isEventPubliclyActive(
  event: PlatformEvent,
  nowMs = Date.now(),
): boolean {
  if (event.status !== "approved") return false;
  if (!usesLocalDatabase()) return true;
  const end = event.endsAt ?? event.startsAt;
  return new Date(end).getTime() >= nowMs;
}