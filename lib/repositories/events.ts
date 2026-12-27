import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformEvent } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export async function listEvents(limit?: number): Promise<PlatformEvent[]> {
  if (!usesLocalDatabase()) return [];
  const rows = readLocalStore()
    .events.filter((e) => e.status === "approved")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return limit ? rows.slice(0, limit) : rows;
}

export async function listAllEvents(): Promise<PlatformEvent[]> {
  if (!usesLocalDatabase()) return [];
  return readLocalStore().events;
}

export async function getEventBySlug(slug: string): Promise<PlatformEvent | null> {
  if (!usesLocalDatabase()) return null;
  return (
    readLocalStore().events.find(
      (e) => e.slug === slug && e.status === "approved",
    ) ?? null
  );
}

export async function setEventStatus(
  eventId: string,
  status: PlatformEvent["status"],
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const evt = s.events.find((e) => e.id === eventId);
    if (evt) evt.status = status;
  });
  await logAudit({
    actorUserId,
    action: "event_status",
    entity: "event",
    entityId: eventId,
    detail: status,
  });
}