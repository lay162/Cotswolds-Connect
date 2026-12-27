/**
 * End-to-end local store workflow smoke test (run: npx tsx scripts/delivery-workflows.ts)
 */
import { readLocalStore } from "../lib/platform/local/store";
import { createLead } from "../lib/repositories/leads";
import { createCommunityPost, setCommunityPostStatus } from "../lib/repositories/community";
import { approveBusinessApplication } from "../lib/repositories/admin";
import { updateBusinessProfile } from "../lib/repositories/businesses";
import { createEvent, setEventStatus } from "../lib/repositories/events";
import { upsertTownAdminNotes } from "../lib/repositories/admin";

async function main() {
const before = readLocalStore();
const leadCount = before.leads.length;

const lead = await createLead({
  serviceCategorySlug: "plumbing",
  townSlug: "stow-on-the-wold",
  description: "Delivery test enquiry — please ignore.",
  contactName: "Test Resident",
  contactEmail: "test@example.local",
  sharedDistribution: true,
  consent: true,
  consentVersion: "1",
});
if (!lead.assignedBusinessIds.includes("biz-cotswold-plumbing")) {
  throw new Error("Lead not assigned to Cotswold Plumbing");
}

await updateBusinessProfile("biz-cotswold-plumbing", {
  tagline: "Updated tagline (delivery test)",
});

const post = await createCommunityPost({
  authorUserId: "usr-resident",
  title: "Delivery test post",
  body: "This is a moderation workflow test post with enough characters.",
  category: "general",
  townSlug: "stow-on-the-wold",
});
await setCommunityPostStatus(post.id, "approved", "usr-moderator");

const evt = await createEvent({
  title: "Delivery test coffee morning",
  description: "Event workflow test.",
  townSlug: "stow-on-the-wold",
  startsAt: new Date(Date.now() + 86400000).toISOString(),
  businessId: "biz-cotswold-plumbing",
  submittedByUserId: "usr-business",
});
await setEventStatus(evt.id, "approved", "usr-moderator");

const pending = before.businessApplications.find((a) => a.status === "pending");
if (pending) {
  await approveBusinessApplication(pending.id, "usr-admin");
}

await upsertTownAdminNotes(
  "stow-on-the-wold",
  "Delivery test admin notes — persisted locally.",
  "usr-admin",
);

const after = readLocalStore();
if (after.leads.length <= leadCount) throw new Error("Lead not persisted");
const biz = after.businesses.find((b) => b.slug === "cotswold-plumbing-heating");
if (biz?.tagline !== "Updated tagline (delivery test)") {
  throw new Error("Business profile update not persisted");
}
if (!after.townOverrides["stow-on-the-wold"]?.adminNotes?.includes("Delivery test")) {
  throw new Error("Town override not persisted");
}

console.log("All delivery workflow checks passed.");
console.log(`Latest lead id: ${lead.id}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});