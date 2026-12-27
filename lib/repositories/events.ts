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

export async function getEventById(id: string): Promise<PlatformEvent | null> {
  if (!usesLocalDatabase()) return null;
  return readLocalStore().events.find((e) => e.id === id) ?? null;
}

export async function getEventBySlug(slug: string): Promise<PlatformEvent | null> {
  if (!usesLocalDatabase()) return null;
  return (
    readLocalStore().events.find(
      (e) => e.slug === slug && e.status === "approved",
    ) ?? null
  );
}

export async function createEvent(input: {
  title: string;
  description: string;
  townSlug: string;
  venue?: string;
  startsAt: string;
  businessId?: string;
  submittedByUserId?: string;
}): Promise<PlatformEvent> {
  if (!usesLocalDatabase()) throw new Error("Supabase not implemented");
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const evt: PlatformEvent = {
    id: `evt-${Date.now()}`,
    slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`,
    title: input.title,
    description: input.description,
    category: "community",
    townSlug: input.townSlug,
    venue: input.venue ?? "TBC",
    organiser: input.businessId ? "Member business" : "Community member",
    startsAt: input.startsAt,
    businessId: input.businessId,
    status: "pending",
  };
  await updateLocalStore((s) => {
    s.events.unshift(evt);
  });
  await logAudit({
    actorUserId: input.submittedByUserId,
    action: "event_created",
    entity: "event",
    entityId: evt.id,
  });
  return evt;
}

export async function updateEvent(
  eventId: string,
  patch: Partial<Pick<PlatformEvent, "title" | "description" | "venue" | "startsAt">>,
  actorUserId?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const evt = s.events.find((e) => e.id === eventId);
    if (!evt) return;
    Object.assign(evt, patch);
  });
  await logAudit({
    actorUserId,
    action: "event_updated",
    entity: "event",
    entityId: eventId,
  });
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