/**
 * Stage C3 browser verification — administration & operational management.
 * Produces screenshots under /opt/cursor/artifacts/c3-verification (or C3_SCREENSHOT_DIR).
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { resetLocalStore } from "./helpers/reset-store";
import { captureStep, ensureScreenshotDir } from "./helpers/screenshots";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetLocalStore();
  ensureScreenshotDir();
});

test("C3.1 Super admin — user directory, search and role filter", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/users");
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await expect(page.getByRole("table")).toContainText("admin@demo.cotswoldsconnect.local");
  await captureStep(page, "c3-01-users-directory-full.png");

  await page.getByPlaceholder("Search name or email").fill("regional@demo");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page.getByRole("cell", { name: "regional@demo.cotswoldsconnect.local" })).toBeVisible();
  await expect(page.getByText(/\d+ account\(s\)/)).toContainText("1 account");
  await captureStep(page, "c3-02-users-search-filtered.png");

  await page.goto("/admin/users");
  await page.locator('select[name="role"]').selectOption("business_owner");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page.getByText("Sam Plumber")).toBeVisible();
  await expect(page.getByText("business@demo.cotswoldsconnect.local")).toBeVisible();
  await captureStep(page, "c3-03-users-role-business-owner.png");
});

test("C3.2 Super admin — hub search, needs-action filter, verification labels", async ({
  page,
}) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText("Needs attention")).toBeVisible();
  await captureStep(page, "c3-04-admin-hub-default.png");

  await page.locator("#hub-q").fill("Cotswold Plumbing");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/q=Cotswold/);
  const businessesSection = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: /Businesses/ }) })
    .first();
  await expect(businessesSection).toBeVisible();
  const bizTable = businessesSection.locator("table");
  await expect(bizTable.getByRole("cell", { name: /Cotswold Plumbing & Heating/ })).toHaveCount(1);
  await expect(bizTable.locator("tbody")).toContainText(
    /Not verified|Verification in progress|Verified/,
  );
  await captureStep(page, "c3-05-hub-search-business.png");

  await page.goto("/admin?needsAction=1");
  await expect(page.getByRole("checkbox", { name: /Needs action only/ })).toBeChecked();
  await captureStep(page, "c3-06-hub-needs-action-only.png");
});

test("C3.4 Regional admin — scoped data only (Oxfordshire hidden)", async ({ page }) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText(/Regional view/)).toBeVisible();
  await expect(page.getByText("Burford Craft Supplies")).toHaveCount(0);
  await expect(page.getByText("Burford Artisan Prints")).toHaveCount(0);
  const appsHeading = page.getByRole("heading", { name: /Business applications/ });
  await expect(appsHeading).toBeVisible();
  await expect(appsHeading).not.toContainText("Burford Artisan Prints");
  await captureStep(page, "c3-08-regional-gloucestershire-scope.png");

  await page.goto("/admin/users");
  await expect(page).toHaveURL(/access-denied/);
  await captureStep(page, "c3-09-regional-denied-users.png");
});

test("C3.3 Super admin — approve business application via UI (persists after reload)", async ({
  page,
}) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin#applications");
  const heading = page.getByRole("heading", { name: /Business applications/ });
  const beforeText = await heading.textContent();
  await page.locator("#applications").getByRole("button", { name: "Approve" }).first().click();
  await expect(heading).not.toHaveText(beforeText ?? "");
  await page.reload();
  await expect(heading).not.toHaveText(beforeText ?? "");
  await captureStep(page, "c3-07-application-approved-persists.png");
});

test("C3.5 Moderator — moderation hub without verification admin", async ({ page }) => {
  await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByRole("link", { name: "Verification", exact: true })).toHaveCount(0);
  await expect(page.locator("table").first()).toBeVisible();
  await captureStep(page, "c3-10-moderator-hub.png");

  await page.goto("/admin/verification");
  await expect(page).toHaveURL(/access-denied/);
  await captureStep(page, "c3-11-moderator-denied-verification.png");
});

test("C3.6 Mobile viewport — super admin hub and users usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByLabel(/Search queues/i)).toBeVisible();
  await captureStep(page, "c3-12-mobile-admin-hub.png");

  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await captureStep(page, "c3-13-mobile-users-directory.png");
});