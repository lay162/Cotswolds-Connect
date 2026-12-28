/**
 * Seed idempotency and demo queue markers — npm run test:seed-demo
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { applicationNeedsAction } from "../lib/admin/hub-counts";
import { createInitialLocalStore } from "../lib/platform/local/seed";
import type { PlatformStore } from "../lib/platform/local/types";
import { resetLocalStore, readLocalStore } from "../lib/platform/local/store";

const DEMO_QUEUE_IDS = [
  "bapp-seed-pending",
  "bapp-seed-pending-oxon",
  "claim-pending-burford",
  "found-pending",
  "news-pending",
  "evt-pending",
  "off-pending",
  "job-pending",
  "rev-pending",
  "rev-response-pending",
  "post-pending",
  "crep-open",
  "vcase-seed-larks-review",
];

function structuralFingerprint(store: PlatformStore) {
  return JSON.stringify({
    users: store.users.length,
    businesses: store.businesses.map((b) => b.id).sort(),
    applications: store.businessApplications.map((a) => `${a.id}:${a.status}`).sort(),
    pendingApps: store.businessApplications.filter(applicationNeedsAction).length,
    claims: store.businessClaims.map((c) => c.id).sort(),
    founding: store.foundingApplications.map((f) => f.id).sort(),
    newsPending: store.news.filter((n) => n.status === "pending").length,
    eventsPending: store.events.filter((e) => e.status === "pending").length,
  });
}

async function main() {
  const a = createInitialLocalStore();
  const b = createInitialLocalStore();
  if (structuralFingerprint(a) !== structuralFingerprint(b)) {
    throw new Error("createInitialLocalStore() structural shape is not stable");
  }

  resetLocalStore();
  const once = structuralFingerprint(readLocalStore());
  resetLocalStore();
  const twice = structuralFingerprint(readLocalStore());
  if (once !== twice) {
    throw new Error("resetLocalStore() is not structurally idempotent");
  }

  const store = readLocalStore();
  for (const id of DEMO_QUEUE_IDS) {
    const found =
      store.businessApplications.some((x) => x.id === id) ||
      store.businessClaims.some((x) => x.id === id) ||
      store.foundingApplications.some((x) => x.id === id) ||
      store.news.some((x) => x.id === id) ||
      store.events.some((x) => x.id === id) ||
      store.offers.some((x) => x.id === id) ||
      store.jobs.some((x) => x.id === id) ||
      store.reviews.some((x) => x.id === id) ||
      store.communityPosts.some((x) => x.id === id) ||
      store.communityReports.some((x) => x.id === id) ||
      store.verificationCases.some((x) => x.id === id);
    if (!found) throw new Error(`Missing demo queue id in seed: ${id}`);
  }

  const snippet = join(process.cwd(), "scripts/ci-prepare-local-store.mjs");
  if (!readFileSync(snippet, "utf8").includes("createInitialLocalStore")) {
    throw new Error("CI prepare script must use createInitialLocalStore");
  }

  console.log("PASS test:seed-demo (deterministic seed, demo queue ids present)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});