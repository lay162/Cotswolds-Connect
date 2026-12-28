/**
 * End-to-end local store workflow smoke test (run: npx tsx scripts/delivery-workflows.ts)
 */
import { readLocalStore, resetLocalStore } from "../lib/platform/local/store";
import {
  createLead,
  getLeadForResident,
  listLeadsForResident,
  updateLeadStatus,
} from "../lib/repositories/leads";
import { createJob, setJobStatus } from "../lib/repositories/jobs";
import {
  listPublishedReviewsForBusiness,
  respondToReview,
  setReviewResponseStatus,
  setReviewStatus,
  submitReview,
} from "../lib/repositories/reviews";
import { setBusinessMembershipCode, updateBusinessProfile } from "../lib/repositories/businesses";
import {
  createCommunityComment,
  createCommunityPost,
  createCommunityReport,
  listOpenCommunityReports,
  resolveCommunityReport,
  setCommunityPostStatus,
  toggleCommunityPostReaction,
} from "../lib/repositories/community";
import { approveBusinessApplication } from "../lib/repositories/admin";
import {
  approveBusinessClaim,
  submitBusinessClaim,
} from "../lib/repositories/ownership";
import {
  adminGrantVerificationThroughScheme,
  startOrUpdateVerificationIntake,
} from "../lib/repositories/verification";
import { createOffer, setOfferStatus } from "../lib/repositories/offers";
import { createEvent, setEventStatus } from "../lib/repositories/events";
import { createNewsSubmission, setNewsStatus } from "../lib/repositories/news";
import {
  addFoundingApplication,
  acceptFoundingApplication,
  rejectFoundingApplication,
  upsertTownAdminNotes,
} from "../lib/repositories/admin";
import { getFoundingStats } from "../lib/repositories/membership";
import { registerResident, updateOwnProfile } from "../lib/repositories/users";
import {
  listMessagesInThread,
  replyToThread,
  startThread,
} from "../lib/repositories/messages";
import { LOCAL_DEMO_PASSWORD, verifyPassword } from "../lib/security/password";

async function main() {
resetLocalStore();
const before = readLocalStore();
const leadCount = before.leads.length;

const lead = await createLead({
  serviceCategorySlug: "plumbing",
  townSlug: "stow-on-the-wold",
  description: "Delivery test enquiry — please ignore.",
  contactName: "Test Resident",
  contactEmail: "test@example.local",
  sharedDistribution: true,
  consentVersion: "1",
  residentUserId: "usr-resident",
});
const residentLeads = await listLeadsForResident("usr-resident");
if (!residentLeads.some((l) => l.id === lead.id)) {
  throw new Error("Resident enquiry history missing new lead");
}
if (!(await getLeadForResident(lead.id, "usr-admin"))) {
  /* admin cannot read resident lead */
} else {
  throw new Error("Admin should not access resident lead");
}
if (!(await getLeadForResident(lead.id, "usr-resident"))) {
  throw new Error("Resident should access own lead");
}
if (!lead.assignedBusinessIds.includes("biz-cotswold-plumbing")) {
  throw new Error("Lead not assigned to Cotswold Plumbing");
}
await updateLeadStatus(lead.id, "contacted", "usr-business");
const leadAfter = readLocalStore().leads.find((l) => l.id === lead.id);
if (leadAfter?.status !== "contacted") throw new Error("Lead status not updated");

await updateBusinessProfile(
  "biz-cotswold-plumbing",
  { tagline: "Updated tagline (delivery test)" },
  "usr-business",
  {
    id: "usr-business",
    businessId: "biz-cotswold-plumbing",
    role: "business_owner",
  },
);

const post = await createCommunityPost({
  authorUserId: "usr-resident",
  title: "Delivery test post",
  body: "This is a moderation workflow test post with enough characters.",
  category: "general",
  townSlug: "stow-on-the-wold",
});
await setCommunityPostStatus(post.id, "approved", "usr-moderator");

const comment = await createCommunityComment({
  postId: post.id,
  authorUserId: "usr-resident",
  body: "Journey test comment with enough length.",
});
if (!comment.id) throw new Error("Comment not created");

const reaction = await toggleCommunityPostReaction(post.id, "usr-mod");
if (reaction.count < 1) throw new Error("Reaction count not updated");

const reportPost = await createCommunityPost({
  authorUserId: "usr-resident",
  title: "Journey test post to report",
  body: "Content that will be reported in the automated journey test.",
  category: "general",
});
await setCommunityPostStatus(reportPost.id, "approved", "usr-moderator");
await createCommunityReport({
  targetType: "post",
  targetId: reportPost.id,
  reporterUserId: "usr-mod",
  reason: "spam",
});
const openReports = await listOpenCommunityReports();
if (!openReports.some((r) => r.targetId === reportPost.id)) {
  throw new Error("Report not listed as open");
}
const toResolve = openReports.find((r) => r.targetId === reportPost.id)!;
await resolveCommunityReport(toResolve.id, "content_removed", "usr-admin");

const evt = await createEvent({
  title: "Delivery test coffee morning",
  description: "Event workflow test.",
  townSlug: "stow-on-the-wold",
  startsAt: new Date(Date.now() + 86400000).toISOString(),
  businessId: "biz-cotswold-plumbing",
  submittedByUserId: "usr-business",
});
await setEventStatus(evt.id, "approved", "usr-moderator");

const claim = await submitBusinessClaim({
  businessId: "biz-campden-build",
  applicantUserId: "usr-resident",
  claimantName: "Jamie Resident",
  claimantEmail: "resident@demo.cotswoldsconnect.local",
  role: "owner",
  evidenceSummary:
    "Journey test claim — registered owner evidence placeholder with sufficient length.",
  evidenceUrls: ["https://example.com/proof"],
});
await approveBusinessClaim(claim.id, "usr-admin");

const offer = await createOffer(
  {
    businessId: "biz-cotswold-plumbing",
    title: "Journey test radiator flush offer",
    description: "Automated journey test offer description.",
    townSlug: "stow-on-the-wold",
    expiresAt: new Date(Date.now() + 86400000 * 14).toISOString(),
    redemptionHint: "Quote JOURNEY at booking",
  },
  {
    id: "usr-business",
    businessId: "biz-cotswold-plumbing",
    role: "business_owner",
  },
);
await setOfferStatus(offer.id, "approved", "usr-moderator");

const article = await createNewsSubmission({
  title: "Journey test parish notice",
  excerpt: "Short summary for automated news workflow testing.",
  body: "This body has enough characters for the news submission validation rules in journey tests.",
  category: "Community",
  authorUserId: "usr-resident",
  authorName: "Jordan Resident",
});
await setNewsStatus(article.id, "published", "usr-mod");

const review = await submitReview({
  businessId: "biz-lark-coffee",
  authorUserId: "usr-mod",
  rating: 4,
  body: "Journey test review with sufficient detail for moderation rules.",
});
await setReviewStatus(review.id, "published", "usr-admin");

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
const campden = after.businesses.find((b) => b.id === "biz-campden-build");
if (campden?.ownerUserId !== "usr-resident") {
  throw new Error("Claim approval did not link owner");
}
await startOrUpdateVerificationIntake({
  businessId: "biz-campden-build",
  applicantUserId: "usr-resident",
  structure: "sole_trader",
  tradingName: campden?.name ?? "Campden Build",
  applicantLegalName: "Jordan Resident",
  applicantEmail: "resident@demo.cotswoldsconnect.local",
  primaryCategorySlug: campden?.categorySlugs[0],
});
await adminGrantVerificationThroughScheme({
  businessId: "biz-campden-build",
  actorUserId: "usr-admin",
  reason: "Delivery workflow test grant via verification scheme",
});
if (!readLocalStore().businesses.find((b) => b.id === "biz-campden-build")?.verified) {
  throw new Error("Verification scheme grant not applied");
}
const resident = after.users.find((u) => u.id === "usr-resident");
if (resident?.businessId !== "biz-campden-build") {
  throw new Error("Resident user not linked to claimed business");
}

const adminSeed = after.users.find((u) => u.id === "usr-admin");
if (!adminSeed?.passwordHash || !verifyPassword(LOCAL_DEMO_PASSWORD, adminSeed.passwordHash)) {
  throw new Error("Seed admin password hash invalid");
}

const newResident = await registerResident({
  email: "journey.new.resident@example.local",
  displayName: "Journey New Resident",
  password: "JourneyTestPass99",
  homeTownSlug: "stow-on-the-wold",
  interestSlugs: ["events"],
  newsletterOptIn: false,
  consentVersion: "1",
});
if (!readLocalStore().users.find((u) => u.email === newResident.email)) {
  throw new Error("Registered resident not persisted");
}
try {
  await registerResident({
    email: "journey.new.resident@example.local",
    displayName: "Duplicate",
    password: "JourneyTestPass99",
    homeTownSlug: "stow-on-the-wold",
    interestSlugs: [],
    newsletterOptIn: false,
    consentVersion: "1",
  });
  throw new Error("Expected duplicate registration to fail");
} catch (e) {
  if (!(e instanceof Error) || !e.message.includes("already exists")) throw e;
}

await updateOwnProfile(newResident.id, newResident.id, {
  displayName: "Journey Resident Updated",
});
const updatedResident = readLocalStore().users.find((u) => u.id === newResident.id);
if (updatedResident?.displayName !== "Journey Resident Updated") {
  throw new Error("Profile update failed");
}
try {
  await updateOwnProfile(newResident.id, "usr-admin", { displayName: "Hack" });
  throw new Error("Expected cross-user profile update to fail");
} catch (e) {
  if (!(e instanceof Error) || !e.message.includes("Forbidden")) throw e;
}

const thread = await startThread({
  residentUserId: newResident.id,
  businessId: "biz-cotswold-plumbing",
  subject: "Journey test message subject",
  body: "Hello — journey test message body.",
});
await replyToThread(thread.id, "usr-business", "Thanks for your message — business reply.");
const residentView = await listMessagesInThread(thread.id, newResident.id);
if (residentView.length !== 2) {
  throw new Error("Resident should see two messages in thread");
}
try {
  await listMessagesInThread(thread.id, "usr-mod");
  throw new Error("Moderator should not access private thread");
} catch (e) {
  if (!(e instanceof Error) || !e.message.includes("Forbidden")) throw e;
}

const job = await createJob(
  {
    businessId: "biz-cotswold-plumbing",
    title: "Journey test vacancy",
    employmentType: "Part-time",
    description: "Journey test job listing with enough characters for validation.",
    townSlug: "stow-on-the-wold",
    closesAt: new Date(Date.now() + 86400000 * 14).toISOString(),
    applyEmail: "jobs@demo.cotswoldsconnect.local",
  },
  { id: "usr-business", businessId: "biz-cotswold-plumbing", role: "business_owner" },
);
await setJobStatus(job.id, "approved", "usr-admin");
const publicJobs = await import("../lib/repositories/jobs").then((m) => m.listJobs());
if (!publicJobs.some((j) => j.id === job.id)) throw new Error("Approved job not public");

await setBusinessMembershipCode("biz-cotswold-plumbing", "premium", "usr-admin");
if (readLocalStore().businesses.find((b) => b.id === "biz-cotswold-plumbing")?.membershipCode !== "premium") {
  throw new Error("Membership tier not assigned");
}

const journeyReview = await submitReview({
  businessId: "biz-cotswold-plumbing",
  authorUserId: "usr-resident",
  rating: 5,
  body: "Journey test review with enough characters for moderation.",
});
await setReviewStatus(journeyReview.id, "published", "usr-mod");
await respondToReview(
  journeyReview.id,
  { id: "usr-business", businessId: "biz-cotswold-plumbing", role: "business_owner" },
  "Thank you for your feedback — journey test response.",
);
await setReviewResponseStatus(journeyReview.id, "published", "usr-mod");
const published = await listPublishedReviewsForBusiness("biz-cotswold-plumbing");
if (!published.find((r) => r.id === journeyReview.id)?.businessResponse) {
  throw new Error("Review response not published");
}

const slotsBefore = (await getFoundingStats()).slotsUsed;
const fapp = await addFoundingApplication({
  businessName: "Journey Founding Co",
  contactName: "Founder",
  email: "founding-journey@example.local",
  townSlug: "stow-on-the-wold",
});
await acceptFoundingApplication(fapp.id, "usr-admin");
const slotsAfterAccept = (await getFoundingStats()).slotsUsed;
if (slotsAfterAccept !== slotsBefore + 1) {
  throw new Error("Founding accept did not increment slots");
}
const decided = readLocalStore().foundingApplications.find((a) => a.id === fapp.id);
if (decided?.status !== "accepted") throw new Error("Founding status not accepted");
const fapp2 = await addFoundingApplication({
  businessName: "Journey Reject Co",
  contactName: "Other",
  email: "founding-reject@example.local",
  townSlug: "moreton-in-marsh",
});
await rejectFoundingApplication(fapp2.id, "usr-admin", "Not a fit for this cohort");
const rejected = readLocalStore().foundingApplications.find((a) => a.id === fapp2.id);
if (rejected?.status !== "rejected") throw new Error("Founding reject failed");
const slotsAfterReject = (await getFoundingStats()).slotsUsed;
if (slotsAfterReject !== slotsAfterAccept) {
  throw new Error("Reject must not change founding slot count");
}

console.log("All delivery workflow checks passed.");
console.log(`Latest lead id: ${lead.id}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});