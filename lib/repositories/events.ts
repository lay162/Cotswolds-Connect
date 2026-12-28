import { readPublicCatalog } from "@/lib/platform/data-access/public-read";
import { logAudit, readLocalStore, updateLocalStore } from "@/lib/platform/local/store";
import type { PlatformEvent } from "@/lib/platform/local/types";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { assertUserCanEditBusiness } from "@/lib/repositories/ownership";

function isEventExpired(event: PlatformEvent): boolean {
  const end = event.endsAt ?? event.startsAt;
  return new Date(end).getTime() < Date.now();
}

function publicEvents(catalog: NonNullable<ReturnType<typeof readPublicCatalog>>) {
  return catalog.events.filter((e) => e.status === "approved");
}

export async function listEvents(limit?: number): Promise<PlatformEvent[]> {
  const catalog = readPublicCatalog();
  if (!catalog) return [];
  const rows = publicEvents(catalog)
    .filter((e) => (usesLocalDatabase() ? !isEventExpired(e) : true))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return limit ? rows.slice(0, limit) : rows;
}

function normalizeEventStatus(event: PlatformEvent): PlatformEvent {
  if (event.status === "approved" && isEventExpired(event)) {
    return { ...event, status: "expired" };
  }
  return event;
}

export async function listAllEvents(): Promise<PlatformEvent[]> {
  if (!usesLocalDatabase()) return listEvents();
  return readLocalStore().events.map(normalizeEventStatus);
}

export async function getEventById(id: string): Promise<PlatformEvent | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  return catalog.events.find((e) => e.id === id) ?? null;
}

export async function getEventBySlug(slug: string): Promise<PlatformEvent | null> {
  const catalog = readPublicCatalog();
  if (!catalog) return null;
  const event = publicEvents(catalog).find((e) => e.slug === slug);
  if (!event) return null;
  if (usesLocalDatabase() && isEventExpired(event)) return null;
  return event;
}

export async function listEventsForBusiness(businessId: string): Promise<PlatformEvent[]> {
  return (await listAllEvents()).filter((e) => e.businessId === businessId);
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
  if (input.businessId && input.submittedByUserId) {
    const store = readLocalStore();
    const business = store.businesses.find((b) => b.id === input.businessId);
    const user = store.users.find((u) => u.id === input.submittedByUserId);
    if (business && user) {
      assertUserCanEditBusiness(user, business);
    }
  }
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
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
  rejectedReason?: string,
): Promise<void> {
  if (!usesLocalDatabase()) return;
  await updateLocalStore((s) => {
    const evt = s.events.find((e) => e.id === eventId);
    if (!evt) return;
    evt.status = status;
    evt.updatedAt = new Date().toISOString();
    if (status === "rejected") evt.rejectedReason = rejectedReason;
  });
  await logAudit({
    actorUserId,
    action: "event_status",
    entity: "event",
    entityId: eventId,
    detail: rejectedReason ? `${status}:${rejectedReason}` : status,
  });
}