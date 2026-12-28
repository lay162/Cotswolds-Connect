/**
 * Founding programme integrity (npm run test:founding-integrity)
 */
import { readLocalStore, resetLocalStore, updateLocalStore } from "../lib/platform/local/store";
import {
  acceptFoundingApplication,
  addFoundingApplication,
  rejectFoundingApplication,
} from "../lib/repositories/admin";
import {
  FOUNDING_PROGRAMME_MAX_SLOTS,
  FOUNDING_RECRUITMENT_WINDOW_DAYS,
} from "../lib/founding/constants";
import {
  countAcceptedFoundingApplications,
  isFoundingRecruitmentOpen,
} from "../lib/founding/programme";
import { getFoundingStats } from "../lib/repositories/membership";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

async function main() {
  resetLocalStore();
  const store = readLocalStore();
  const start = Date.parse(store.foundingWindowStartsAt ?? store.foundingWindowEndsAt);
  const end = Date.parse(store.foundingWindowEndsAt);
  const windowDays = (end - start) / (86400000);
  assert(Math.round(windowDays) === FOUNDING_RECRUITMENT_WINDOW_DAYS, "90-day recruitment window");

  const biz = store.businesses.find((b) => b.id === "biz-cotswold-plumbing")!;
  const app = await addFoundingApplication({
    businessName: biz.name,
    contactName: "Sam",
    email: biz.email ?? "business@demo.cotswoldsconnect.local",
    townSlug: biz.primaryTownSlug,
  });
  await acceptFoundingApplication(app.id, "usr-admin");
  const after = readLocalStore();
  const accepted = after.foundingApplications.find((a) => a.id === app.id)!;
  assert(accepted.status === "accepted", "Accepted status");
  assert(!!accepted.priceProtectedUntil, "Price protection recorded on application");
  assert(!!accepted.acceptedAt, "acceptedAt set");
  const linked = after.businesses.find((b) => b.id === biz.id)!;
  assert(linked.foundingMember === true, "Business foundingMember flag");
  assert(!!linked.foundingPriceProtectedUntil, "Business price protection");
  assert(
    countAcceptedFoundingApplications(after) === 1,
    "Slot count from accepted applications",
  );
  assert((await getFoundingStats()).slotsUsed === 1, "Stats slotsUsed");

  try {
    await acceptFoundingApplication(app.id, "usr-admin");
    throw new Error("Double accept should fail");
  } catch (e) {
    assert(
      e instanceof Error &&
        (e.message.includes("already") ||
          e.message.includes("decided") ||
          e.message.includes("awaiting")),
      `Double accept blocked: ${e instanceof Error ? e.message : e}`,
    );
  }
  assert(countAcceptedFoundingApplications(readLocalStore()) === 1, "No double slot");

  const rejectApp = await addFoundingApplication({
    businessName: "Reject Co",
    contactName: "X",
    email: "reject-founding@example.local",
    townSlug: "stow-on-the-wold",
  });
  await rejectFoundingApplication(rejectApp.id, "usr-admin", "No");
  assert(countAcceptedFoundingApplications(readLocalStore()) === 1, "Reject does not use slot");

  await updateLocalStore((s) => {
    s.foundingWindowEndsAt = new Date(Date.now() - 86400000).toISOString();
  });
  assert(!isFoundingRecruitmentOpen(readLocalStore()), "Closed window detected");
  const late = await addFoundingApplication({
    businessName: "Late Co",
    contactName: "Y",
    email: "late@example.local",
    townSlug: "stow-on-the-wold",
  });
  try {
    await acceptFoundingApplication(late.id, "usr-admin");
    throw new Error("Accept after window should fail");
  } catch (e) {
    assert(e instanceof Error && e.message.includes("window"), "Window blocks accept");
  }

  const audit = readLocalStore().auditLog.filter((a) =>
    a.action.startsWith("founding_application_"),
  );
  assert(audit.some((a) => a.action === "founding_application_accepted"), "Audit accept");
  assert(audit.some((a) => a.action === "founding_application_rejected"), "Audit reject");

  resetLocalStore();
  const future = new Date(Date.now() + 86400000 * 30).toISOString();
  await updateLocalStore((s) => {
    s.foundingWindowEndsAt = future;
    s.foundingSlotsUsed = FOUNDING_PROGRAMME_MAX_SLOTS;
    for (let i = 0; i < FOUNDING_PROGRAMME_MAX_SLOTS; i++) {
      s.foundingApplications.push({
        id: `fapp-fill-${i}`,
        businessName: `Fill ${i}`,
        contactName: "F",
        email: `fill${i}@example.local`,
        townSlug: "stow-on-the-wold",
        status: "accepted",
        createdAt: new Date().toISOString(),
        acceptedAt: new Date().toISOString(),
      });
    }
  });
  const overflow = await addFoundingApplication({
    businessName: "One too many",
    contactName: "Z",
    email: "overflow@example.local",
    townSlug: "stow-on-the-wold",
  });
  try {
    await acceptFoundingApplication(overflow.id, "usr-admin");
    throw new Error("50 cap should block");
  } catch (e) {
    assert(e instanceof Error && e.message.includes("slots"), "Cap enforced");
  }

  console.log("All founding integrity checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});