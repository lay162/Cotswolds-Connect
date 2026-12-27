import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const storePath = join(root, "data/local/store.json");

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

function ok(msg) {
  console.log("OK:", msg);
}

if (!existsSync(storePath)) {
  fail(
    `Missing ${storePath} — run the app once (npm run dev) to seed the local store.`,
  );
}

let store;
try {
  store = JSON.parse(readFileSync(storePath, "utf8"));
} catch (e) {
  fail(`Could not parse store: ${e}`);
}

if (store.version !== 1) fail(`Unexpected store version ${store.version}`);
ok(`readLocalStore shape — ${store.businesses.length} businesses, ${store.leads.length} leads`);

function matchBusinessesForLead(
  businesses,
  membershipPlans,
  serviceCategorySlug,
  townSlug,
  max = 5,
) {
  const eligible = new Set(
    membershipPlans.filter((p) => p.leadEligible).map((p) => p.code),
  );
  return businesses
    .filter(
      (b) =>
        b.status === "approved" &&
        eligible.has(b.membershipCode) &&
        b.categorySlugs.includes(serviceCategorySlug) &&
        (b.primaryTownSlug === townSlug || b.serviceTownSlugs.includes(townSlug)),
    )
    .map((b) => b.id)
    .slice(0, max);
}

const plumbingStow = matchBusinessesForLead(
  store.businesses,
  store.membershipPlans,
  "plumbing",
  "stow-on-the-wold",
);

if (!plumbingStow.includes("biz-cotswold-plumbing")) {
  fail(`Expected Cotswold Plumbing in matches, got ${plumbingStow.join(",")}`);
}
ok(`lead matching — plumbing @ Stow → ${plumbingStow.join(", ")}`);

const none = matchBusinessesForLead(
  store.businesses,
  store.membershipPlans,
  "wedding",
  "tetbury",
);
if (none.length !== 0) {
  fail(`Expected no wedding matches in seed, got ${none.length}`);
}
ok("lead matching — no false positives for wedding @ Tetbury");

console.log("\nAll local workflow checks passed.");