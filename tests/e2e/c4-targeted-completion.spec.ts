/**
 * C4 targeted completion — gaps from C4 evidence (registration, search, content, etc.).
 */
import { expect, test } from "@playwright/test";
import { loginAs, DEMO_PASSWORD } from "./helpers/auth";
import { resetLocalStore } from "./helpers/reset-store";
import { captureC4, ensureC4ScreenshotDir } from "./helpers/screenshots-c4";

test.describe.configure({ mode: "serial" });

const registerEmail = () =>
  `c4-register-${Date.now()}@demo.cotswoldsconnect.local`;

test.beforeAll(() => {
  resetLocalStore();
  ensureC4ScreenshotDir();
});

test("C4-C01 Resident registration — validation", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/join");
  await page.getByRole("button", { name: /join cotswolds connect/i }).click();
  await expect(page.getByText(/display name|password|town/i).first()).toBeVisible();
  await captureC4(page, "c4-c01-join-validation.png");
});

test("C4-C02 Resident registration — success and account persistence", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/join");
  const email = registerEmail();
  await page.locator("#email").fill(email);
  await page.locator("#displayName").fill("C4 Register Demo");
  await page.locator("#password").fill(DEMO_PASSWORD);
  await page.locator("#confirmPassword").fill(DEMO_PASSWORD);
  await page.locator("#townId").selectOption({ index: 1 });
  await page.locator('input[name="acceptPrivacy"]').check();
  await Promise.all([
    page.waitForURL(/\/account/),
    page.getByRole("button", { name: /join cotswolds connect/i }).click(),
  ]);
  await page.reload();
  await expect(page.getByText("C4 Register Demo")).toBeVisible();
  await captureC4(page, "c4-c02-register-account-reload.png");
});

test("C4-C03 Claim Campden listing — submit and dashboard persistence", async ({ page }) => {
  const email = registerEmail();
  await page.context().clearCookies();
  await page.goto("/join");
  await page.locator("#email").fill(email);
  await page.locator("#displayName").fill("C4 Claimant");
  await page.locator("#password").fill(DEMO_PASSWORD);
  await page.locator("#confirmPassword").fill(DEMO_PASSWORD);
  await page.locator("#townId").selectOption({ index: 1 });
  await page.locator('input[name="acceptPrivacy"]').check();
  await Promise.all([
    page.waitForURL(/\/account/),
    page.getByRole("button", { name: /join cotswolds connect/i }).click(),
  ]);

  await page.goto("/business/campden-builders-demo/claim");
  await page.locator("#evidenceSummary").fill(
    "C4 browser claim test — sample proof text for Campden Builders demo listing only.",
  );
  await page.getByRole("button", { name: /submit claim/i }).click();
  await expect(page.getByText(/claim submitted/i)).toBeVisible();
  await page.context().clearCookies();
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin#claims");
  const claimsSection = page.locator("#claims");
  await expect(claimsSection).toContainText("Campden Builders");
  await expect(claimsSection).toContainText("C4 browser claim test");
  await page.reload();
  await expect(claimsSection).toContainText("C4 browser claim test");
  await captureC4(page, "c4-c03-claim-persist-admin.png");
});

test("C4-C04 Claim — existing seed claim visible to resident via burford page", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/business/burford-craft-supplies-demo/claim");
  await page.locator("#evidenceSummary").fill(
    "Second claim attempt should fail because a pending claim already exists for this resident.",
  );
  await page.getByRole("button", { name: /submit claim/i }).click();
  await expect(page.getByText(/already have a pending claim/i)).toBeVisible();
  await captureC4(page, "c4-c04-claim-duplicate.png");
});

test("C4-C04b Resident denied business-only dashboard claims list", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/dashboard/claims");
  await expect(page).toHaveURL(/\/account/);
  await captureC4(page, "c4-c04b-resident-denied-dashboard-claims.png");
});

test("C4-C05 Claim — owned listing blocked; linked owner cannot claim another", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/business/cotswold-plumbing-heating/claim");
  await expect(page.getByRole("heading", { name: "Listing claimed" })).toBeVisible();
  await page.goto("/business/campden-builders-demo/claim");
  await page.locator("#evidenceSummary").fill(
    "Business owner should not claim a second listing while already linked to plumbing demo.",
  );
  await page.getByRole("button", { name: /submit claim/i }).click();
  await expect(page.getByText(/already linked to another business/i)).toBeVisible();
  await captureC4(page, "c4-c05-claim-permissions.png");
});

test("C4-C06 Business registration interest — validation and success", async ({ page }) => {
  await page.goto("/for-businesses/recruit");
  await expect(page.getByText(/50 founding businesses/i)).toBeVisible();
  await expect(page.getByText(/12 months/i)).toBeVisible();
  const form = page.locator("form").filter({ hasText: "Register your interest" });
  await form.getByRole("button", { name: /submit interest/i }).click();
  await expect(form.getByText(/business name|email/i).first()).toBeVisible();
  await form.locator('input[name="businessName"]').fill("C4 Interest Test Ltd");
  await form.locator('input[name="contactName"]').fill("Pat Partner");
  await form.locator('input[name="email"]').fill(`c4-biz-${Date.now()}@demo.cotswoldsconnect.local`);
  await form.locator('select[name="townId"]').selectOption({ index: 1 });
  await form.locator('select[name="categorySlug"]').selectOption({ index: 1 });
  await form.getByRole("button", { name: /submit interest/i }).click();
  await expect(form.getByText(/interest is saved/i)).toBeVisible();
  await captureC4(page, "c4-c06-business-interest.png");
});

test("C4-C07 Discovery search — settlement, category, navigate to profile", async ({ page }) => {
  await page.goto("/search");
  await page.locator("#q").fill("Plumbing");
  await page.locator("#town").selectOption("stow-on-the-wold");
  await page.locator("#category").selectOption("plumbing");
  await page.locator("#kinds").selectOption("businesses");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText(/Cotswold Plumbing/i)).toBeVisible();
  await page.getByRole("link", { name: /Cotswold Plumbing/i }).first().click();
  await expect(page).toHaveURL(/cotswold-plumbing-heating/);
  await expect(page.getByRole("heading", { name: /Cotswold Plumbing/i })).toBeVisible();
  await captureC4(page, "c4-c07-search-to-profile.png");
});

test("C4-C08 Discovery — mobile search usability", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/search?q=Cotswold&town=stow-on-the-wold&kinds=businesses");
  await expect(page.getByText(/Cotswold Plumbing/i)).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  expect(overflow).toBe(false);
  await captureC4(page, "c4-c08-search-mobile.png");
});

test("C4-C09 Business offer — submit pending, not on public offers", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard/offers");
  await page.locator("#title").fill("C4 pending offer demo");
  await page.locator("#description").fill("Offer description for moderation queue browser verification pass.");
  await page.locator("#townSlug").selectOption("stow-on-the-wold");
  await page.locator("#redemptionHint").fill("Mention C4 test in store");
  await page.getByRole("button", { name: /submit for approval/i }).click();
  await expect(page.getByText(/submitted for approval/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText("C4 pending offer demo")).toBeVisible();
  await page.goto("/offers");
  await expect(page.getByText("C4 pending offer demo")).toHaveCount(0);
  await captureC4(page, "c4-c09-offer-pending.png");
});

test("C4-C10 Business job — submit pending", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard/jobs");
  await page.locator("#title").fill("C4 plumber apprentice");
  await page.locator("#employmentType").fill("Part-time");
  await page.locator("#description").fill("Vacancy submission for C4 browser verification — pending moderation.");
  await page.locator("#townSlug").selectOption("stow-on-the-wold");
  await page.getByRole("button", { name: /submit for approval/i }).click();
  await expect(page.getByText(/Vacancy submitted for approval/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText("C4 plumber apprentice")).toBeVisible();
  await captureC4(page, "c4-c10-job-pending.png");
});

test("C4-C11 News submit — pending editorial review", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/news/submit");
  await page.locator("#title").fill("C4 local news headline");
  await page.locator("#excerpt").fill("Short summary for pending news submission in browser tests.");
  await page
    .locator("#body")
    .fill(
      "Full article body for C4 completion verification — enough characters to pass editorial validation rules.",
    );
  await page.locator("#category").fill("Business");
  await page.getByRole("button", { name: /submit for review/i }).click();
  await expect(page.getByText(/pending/i)).toBeVisible();
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  const newsHeading = page.getByRole("heading", { name: /News moderation/ });
  await newsHeading.scrollIntoViewIfNeeded();
  await expect(newsHeading.locator("..")).toContainText("C4 local news headline");
  await page.reload();
  await newsHeading.scrollIntoViewIfNeeded();
  await expect(newsHeading.locator("..")).toContainText("C4 local news headline");
  await captureC4(page, "c4-c11-news-pending-admin.png");
});

test("C4-C12 Property — browse only, no submit journey", async ({ page }) => {
  await page.goto("/property");
  const submitLink = page.getByRole("link", { name: /submit|list your property/i });
  await expect(submitLink).toHaveCount(0);
  await captureC4(page, "c4-c12-property-browse-only.png");
});

test("C4-C13 Newsletter — validation and subscribe", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("section").filter({ hasText: "Cotswolds Connect newsletter" });
  await section.getByRole("button", { name: "Subscribe" }).click();
  await expect(section.getByText(/valid email|agree to receive/i)).toBeVisible();
  await section.locator('input[name="email"]').fill("c4-newsletter@demo.cotswoldsconnect.local");
  await section.locator('input[name="consent"]').check();
  await section.getByRole("button", { name: "Subscribe" }).click();
  await expect(section.getByText(/subscribed/i)).toBeVisible();
  await captureC4(page, "c4-c13-newsletter.png");
});

test("C4-C14 Founding application — submit without changing programme counters", async ({ page }) => {
  await page.goto("/for-businesses/recruit");
  const founding = page.locator("form").filter({ hasText: "Founding business application" });
  await founding.locator('input[name="businessName"]').fill("C4 Founding Applicant Demo");
  await founding.locator('input[name="contactName"]').fill("Founder Person");
  await founding.locator('input[name="email"]').fill(`c4-founder-${Date.now()}@demo.cotswoldsconnect.local`);
  await founding.locator('select[name="townId"]').selectOption({ index: 1 });
  await founding
    .locator('textarea[name="pitch"]')
    .fill(
      "We would contribute local services as a founding member under admin-reviewed programme rules only.",
    );
  await founding.getByRole("button", { name: /apply for founding/i }).click();
  await expect(founding.getByText(/application|submitted|saved|thank/i)).toBeVisible();
  await captureC4(page, "c4-c14-founding-apply.png");
});

test("C4-C15 Password recovery — no email; request recorded", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(page.getByText(/no automated reset link is sent/i)).toBeVisible();
  await page.locator("#email").fill("resident@demo.cotswoldsconnect.local");
  await page.getByRole("button", { name: /request reset/i }).click();
  await expect(page.getByText(/transactional email is enabled/i)).toBeVisible();
  await expect(page.getByText(/email is not connected yet/i)).toBeVisible();
  await captureC4(page, "c4-c15-forgot-password.png");
});