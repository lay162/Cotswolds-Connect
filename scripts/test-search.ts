/**
 * Global search & public active content (npm run test:search)
 */
import { readLocalStore, resetLocalStore, updateLocalStore } from "../lib/platform/local/store";
import { globalSearch } from "../lib/repositories/search";
import { matchesSearchQuery } from "../lib/search/text-match";
import { createJob, setJobStatus } from "../lib/repositories/jobs";
import { createOffer, setOfferStatus } from "../lib/repositories/offers";
import { listJobs } from "../lib/repositories/jobs";
import { listOffers } from "../lib/repositories/offers";
import { setBusinessMembershipCode } from "../lib/repositories/businesses";

async function main() {
  resetLocalStore();

  assert(matchesSearchQuery("Cotswold Plumbing & Heating", "plumbin"), "Fuzzy plumbing");
  assert(!matchesSearchQuery("secret pending", "xyzzy"), "No false positive");

  const pendingJob = await createJob(
    {
      businessId: "biz-cotswold-plumbing",
      title: "Secret Pending Role Zzyx",
      employmentType: "Full-time",
      description: "Should not appear in public search until approved.",
      townSlug: "stow-on-the-wold",
      closesAt: new Date(Date.now() + 86400000 * 30).toISOString(),
    },
    { id: "usr-business", businessId: "biz-cotswold-plumbing", role: "business_owner" },
  );

  const searchPending = await globalSearch({ q: "Zzyx", kinds: ["jobs"] });
  assert(searchPending.groups.jobs.length === 0, "Pending job excluded");

  await setJobStatus(pendingJob.id, "approved", "usr-admin");
  const searchApproved = await globalSearch({ q: "Zzyx", kinds: ["jobs"] });
  assert(searchApproved.groups.jobs.length === 1, "Approved job findable");

  await updateLocalStore((s) => {
    const j = s.jobs.find((x) => x.id === pendingJob.id);
    if (j) j.closesAt = new Date(Date.now() - 86400000).toISOString();
  });
  assert((await listJobs()).every((j) => j.id !== pendingJob.id), "Closed job off listings");
  const searchClosed = await globalSearch({ q: "Zzyx", kinds: ["jobs"] });
  assert(searchClosed.groups.jobs.length === 0, "Closed job excluded from search");

  const offer = await createOffer(
    {
      businessId: "biz-cotswold-plumbing",
      title: "Expired Offer Qqqq",
      description: "Offer that will expire for search testing.",
      townSlug: "stow-on-the-wold",
      expiresAt: new Date(Date.now() - 1000).toISOString(),
      redemptionHint: "N/A",
    },
    { id: "usr-business", businessId: "biz-cotswold-plumbing", role: "business_owner" },
  );
  await setOfferStatus(offer.id, "approved", "usr-admin");
  assert((await listOffers()).every((o) => o.id !== offer.id), "Expired offer off listings");
  const searchOffer = await globalSearch({ q: "Qqqq", kinds: ["offers"] });
  assert(searchOffer.groups.offers.length === 0, "Expired offer excluded from search");

  const foundingBiz = readLocalStore().businesses.find((b) => b.foundingMember);
  if (foundingBiz) {
    const protectedUntil = foundingBiz.foundingPriceProtectedUntil;
    await setBusinessMembershipCode(foundingBiz.id, "premium", "usr-admin");
    const after = readLocalStore().businesses.find((b) => b.id === foundingBiz.id)!;
    assert(after.foundingMember === true, "Founding flag after tier change");
    assert(after.foundingPriceProtectedUntil === protectedUntil, "Price protection retained");
  }

  const multi = await globalSearch({ q: "Cotswold", sort: "relevance" });
  assert(multi.total > 0, "Broad search returns results");

  console.log("All search checks passed.");
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});