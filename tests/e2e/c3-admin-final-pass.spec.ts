/**
 * C3 final verification pass — pagination, tablet, admin actions, audit/security.
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import {
  assertNoHorizontalOverflow,
  businessRowLabels,
  businessesSection,
} from "./helpers/admin-businesses";
import { resetLocalStore } from "./helpers/reset-store";
import { captureStep, ensureScreenshotDir } from "./helpers/screenshots";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetLocalStore();
  ensureScreenshotDir();
});

test("C3-F1 Regional pagination — pages, search, clamp, refresh, scope", async ({ page }) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByRole("heading", { name: /Businesses\s*\(13\)/ })).toBeVisible();
  const section = businessesSection(page);
  await expect(page.getByText(/Page 1 of 2 \(13 businesses\)/)).toBeVisible();

  const page1Names = await businessRowLabels(page);
  expect(page1Names).toHaveLength(8);
  expect(page1Names[0]).toContain("Cotswold Plumbing");

  await expect(section.getByText("Oxfordshire sample")).toHaveCount(0);
  await captureStep(page, "c3-f01-regional-business-page-1.png");

  await section.getByRole("link", { name: /Next businesses/ }).click();
  await expect(page).toHaveURL(/bizPage=2/);
  await expect(section.getByText(/Page 2 of 2/)).toBeVisible();
  const page2Names = await businessRowLabels(page);
  expect(page2Names.length).toBeGreaterThan(0);
  expect(page2Names.length).toBeLessThanOrEqual(8);
  expect(page2Names.some((n) => n.includes("[Pagination demo 10]"))).toBe(true);
  await expect(section.getByText("Oxfordshire sample")).toHaveCount(0);
  await captureStep(page, "c3-f02-regional-business-page-2.png");

  await section.getByRole("link", { name: /Previous businesses/ }).click();
  await expect(page).toHaveURL(/\/admin(?:\?[^]*)?$/);
  await expect(section.getByText(/Page 1 of 2/)).toBeVisible();

  await page.reload();
  await expect(section.getByText(/Page 1 of 2/)).toBeVisible();

  await page.goto("/admin?bizPage=99");
  await expect(page).toHaveURL(/bizPage=2/);
  await expect(section.getByText(/Page 2 of 2/)).toBeVisible();

  await page.goto("/admin?bizPage=2");
  await page.locator("#hub-q").fill("Pagination demo 10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/q=Pagination/);
  expect(page.url()).not.toMatch(/bizPage=/);
  await expect(section.getByText(/Pagination demo 10/)).toBeVisible();
  await expect(section.getByText(/Page \d+ of/)).toHaveCount(0);
  await captureStep(page, "c3-f03-regional-search-resets-pagination.png");
});

test("C3-F2 Super admin pagination includes Oxfordshire on national view", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  const section = businessesSection(page);
  await expect(page.getByText(/Page 1 of 3 \(17 businesses\)/)).toBeVisible();
  await page.goto("/admin?bizPage=3");
  await expect(page.getByText(/Page 3 of 3 \(17 businesses\)/)).toBeVisible();
  await expect(section.getByText("Oxfordshire sample")).toBeVisible();
  await page.reload();
  await expect(section.getByText(/Page 3 of 3/)).toBeVisible();
  await captureStep(page, "c3-f04-super-admin-business-page-3-oxon.png");
});

test("C3-F3 Tablet 768px — hub, businesses, users, filters", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await assertNoHorizontalOverflow(page);
  await expect(page.getByLabel(/Search queues/i)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
  await captureStep(page, "c3-f05-tablet-admin-hub.png");

  await page.getByRole("link", { name: "Users" }).click();
  await assertNoHorizontalOverflow(page);
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await captureStep(page, "c3-f06-tablet-users.png");

  await page.goto("/admin");
  await page.locator("#hub-q").fill("Plumbing");
  await page.getByRole("button", { name: "Apply" }).click();
  await assertNoHorizontalOverflow(page);
  await captureStep(page, "c3-f07-tablet-hub-filter.png");
});

test("C3-F4 Admin actions through UI persist after refresh", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");

  await page.locator("#claims").scrollIntoViewIfNeeded();
  const claimsHeading = page.getByRole("heading", { name: /Ownership claims/ });
  if ((await claimsHeading.textContent())?.match(/\([1-9]/)) {
    await page.locator("#claims").getByRole("button", { name: "Approve" }).first().click();
    await page.reload();
  }

  const foundingHeading = page.getByRole("heading", { name: /Founding applications/ });
  await foundingHeading.scrollIntoViewIfNeeded();
  await page.locator("#founding").getByRole("button", { name: "Reject" }).first().click();
  await expect(foundingHeading).toContainText("(0)");
  await page.reload();
  await expect(foundingHeading).toContainText("(0)");
  await captureStep(page, "c3-f08-founding-rejected-persists.png");

  await page.getByRole("heading", { name: /Reviews moderation/ }).scrollIntoViewIfNeeded();
  await page
    .getByRole("heading", { name: /Reviews moderation/ })
    .locator("..")
    .getByRole("button", { name: "Publish" })
    .first()
    .click();
  await page.reload();
  await expect(page.getByRole("heading", { name: /Reviews moderation/ })).toContainText("(0)");

  await page.getByRole("heading", { name: /Events \(incl. pending\)/ }).scrollIntoViewIfNeeded();
  const eventsHeading = page.getByRole("heading", { name: /Events \(incl. pending\)/ });
  await eventsHeading.locator("..").getByRole("button", { name: "Approve" }).first().click();
  await page.reload();

  await page.getByRole("heading", { name: /Offers \(moderation\)/ }).scrollIntoViewIfNeeded();
  await page
    .getByRole("heading", { name: /Offers \(moderation\)/ })
    .locator("..")
    .getByRole("button", { name: "Approve" })
    .first()
    .click();
  await page.reload();

  await page.getByRole("heading", { name: /Job vacancies \(moderation\)/ }).scrollIntoViewIfNeeded();
  await page
    .getByRole("heading", { name: /Job vacancies \(moderation\)/ })
    .locator("..")
    .getByRole("button", { name: "Approve" })
    .first()
    .click();
  await page.reload();

  await page.getByRole("heading", { name: /News moderation/ }).scrollIntoViewIfNeeded();
  await page
    .getByRole("heading", { name: /News moderation/ })
    .locator("..")
    .getByRole("button", { name: "Publish" })
    .first()
    .click();
  await page.reload();

  await page.getByRole("heading", { name: /Community moderation/ }).scrollIntoViewIfNeeded();
  await page
    .getByRole("heading", { name: /Community moderation/ })
    .locator("..")
    .getByRole("button", { name: "Approve" })
    .first()
    .click();
  await page.reload();

  await page.getByRole("heading", { name: /Community reports/ }).scrollIntoViewIfNeeded();
  const reportsHeading = page.getByRole("heading", { name: /Community reports/ });
  const beforeReports = await reportsHeading.textContent();
  await reportsHeading.locator("..").getByRole("button", { name: "Dismiss" }).first().click();
  await page.reload();
  await expect(reportsHeading).not.toHaveText(beforeReports ?? "");

  await captureStep(page, "c3-f09-moderation-actions-applied.png");
});

test("C3-F5 Tier assignment on business row persists", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await page.locator("#hub-q").fill("Pagination demo 01");
  await page.getByRole("button", { name: "Apply" }).click();
  const section = businessesSection(page);
  const row = section.locator("tbody tr").first();
  await row.locator('select[name="membershipCode"]').selectOption("local");
  await row.getByRole("button", { name: "Set tier" }).click();
  await page.reload();
  await page.locator("#hub-q").fill("Pagination demo 01");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(section.locator('select[name="membershipCode"]').first()).toHaveValue("local");
  await captureStep(page, "c3-f10-tier-assignment-persists.png");
});

test("C3-F6 Audit log shows administrative actions", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/audit");
  await expect(page.getByRole("heading", { name: /Administrative audit log/i })).toBeVisible();
  await page.getByPlaceholder("Action prefix").fill("founding");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator("ul li").filter({ hasText: /founding/i }).first()).toBeVisible();
  await captureStep(page, "c3-f11-audit-log-filtered.png");
});

test("C3-F7 Security — roles and direct URLs", async ({ page }) => {
  await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin/verification");
  await expect(page).toHaveURL(/access-denied/);

  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin/users");
  await expect(page).toHaveURL(/access-denied/);

  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin/analytics");
  await expect(page.getByRole("heading", { name: /Analytics/i })).toBeVisible();

  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/verification");
  await expect(page.getByRole("heading", { name: /Verification/i })).toBeVisible();
  await captureStep(page, "c3-f12-super-admin-verification.png");

  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
});