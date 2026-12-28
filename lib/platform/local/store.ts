import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { syncAllBusinessBadgesFromVerificationCases } from "@/lib/verification/sync-badges";
import { backfillAuditLogRegionSlugs } from "@/lib/admin/audit-region-backfill";
import { auditRegionSlugForCounty, countySlugForTown } from "@/lib/admin/regions";
import { auditStateSnapshot, sanitizeAuditDetail } from "@/lib/admin/audit-sanitize";
import { createInitialLocalStore } from "./seed";
import type { AuditLogEntry, PlatformStore } from "./types";

const MAX_AUDIT_ENTRIES = 2000;

export type LogAuditInput = Omit<AuditLogEntry, "id" | "at"> & {
  at?: string;
  townSlug?: string;
  countySlug?: string;
  before?: unknown;
  after?: unknown;
};

const STORE_PATH = join(process.cwd(), "data/local/store.json");

let memoryStore: PlatformStore | null = null;
let writeChain: Promise<void> = Promise.resolve();

function ensureDir() {
  const dir = join(process.cwd(), "data/local");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

export function readLocalStore(): PlatformStore {
  const forceDiskRead = process.env.PLAYWRIGHT_E2E === "1";
  if (!forceDiskRead && memoryStore) return structuredClone(memoryStore);
  ensureDir();
  if (!existsSync(STORE_PATH)) {
    const seed = createInitialLocalStore();
    writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
    memoryStore = seed;
    return structuredClone(seed);
  }
  const raw = JSON.parse(readFileSync(STORE_PATH, "utf8")) as PlatformStore;
  if (!raw.townOverrides) raw.townOverrides = {};
  if (!raw.communityPostReactions) raw.communityPostReactions = [];
  if (!raw.communityReports) raw.communityReports = [];
  if (!raw.businessClaims) raw.businessClaims = [];
  for (const b of raw.businesses ?? []) {
    if (!b.verificationStatus) {
      b.verificationStatus = b.verified ? "verified" : "unverified";
    }
  }
  for (const o of raw.offers ?? []) {
    if (!o.status) o.status = "approved";
    if (!o.createdAt) o.createdAt = raw.updatedAt ?? new Date().toISOString();
    if (!o.updatedAt) o.updatedAt = o.createdAt;
  }
  for (const n of raw.news ?? []) {
    if (!n.status) n.status = "published";
    if (!n.createdAt) n.createdAt = n.publishedAt ?? raw.updatedAt;
    if (!n.updatedAt) n.updatedAt = n.createdAt;
  }
  if (!raw.foundingWindowStartsAt && raw.foundingWindowEndsAt) {
    const end = new Date(raw.foundingWindowEndsAt);
    end.setUTCDate(end.getUTCDate() - 90);
    raw.foundingWindowStartsAt = end.toISOString();
  }
  for (const j of raw.jobs ?? []) {
    if (!j.createdAt) j.createdAt = raw.updatedAt ?? new Date(0).toISOString();
    if (!j.updatedAt) j.updatedAt = j.createdAt;
    if ((j as { status?: string }).status === undefined) j.status = "approved";
  }
  if (!raw.messageThreads) raw.messageThreads = [];
  if (!raw.messages) raw.messages = [];
  if (!raw.notifications) raw.notifications = [];
  if (!raw.reviews) raw.reviews = [];
  if (!raw.verificationCases) raw.verificationCases = [];
  syncAllBusinessBadgesFromVerificationCases(raw);
  if (backfillAuditLogRegionSlugs(raw) > 0) {
    writeFileSync(STORE_PATH, JSON.stringify(raw, null, 2), "utf8");
  }
  memoryStore = raw;
  return structuredClone(raw);
}

export async function writeLocalStore(store: PlatformStore): Promise<void> {
  store.updatedAt = new Date().toISOString();
  memoryStore = store;
  writeChain = writeChain.then(async () => {
    ensureDir();
    writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  });
  await writeChain;
}

export async function updateLocalStore(
  fn: (draft: PlatformStore) => void,
): Promise<PlatformStore> {
  const store = readLocalStore();
  fn(store);
  backfillAuditLogRegionSlugs(store);
  await writeLocalStore(store);
  return store;
}

export function resetLocalStore(): PlatformStore {
  const seed = createInitialLocalStore();
  backfillAuditLogRegionSlugs(seed);
  memoryStore = seed;
  ensureDir();
  writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
  return seed;
}

export async function logAudit(entry: LogAuditInput) {
  const county =
    entry.countySlug ?? (entry.townSlug ? countySlugForTown(entry.townSlug) : undefined);
  const regionSlug = entry.regionSlug ?? auditRegionSlugForCounty(county);
  const beforeState = entry.beforeState ?? auditStateSnapshot(entry.before);
  const afterState = entry.afterState ?? auditStateSnapshot(entry.after);
  const { townSlug: _t, countySlug: _c, before: _b, after: _a, ...rest } = entry;

  await updateLocalStore((s) => {
    s.auditLog.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      at: entry.at ?? new Date().toISOString(),
      ...rest,
      detail: sanitizeAuditDetail(rest.detail),
      regionSlug,
      beforeState,
      afterState,
    });
    if (s.auditLog.length > MAX_AUDIT_ENTRIES) s.auditLog.length = MAX_AUDIT_ENTRIES;
  });
}