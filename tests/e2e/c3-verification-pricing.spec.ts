/**
 * C3 targeted pass — verification administration + membership plan pricing.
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

test("C3-V1 Super admin — verification dashboard review and insurance override", async ({
  page,
}) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/verification");
  await expect(page.getByRole("heading", { name: "Verification dashboard" })).toBeVisible();
  const larksRow = page.locator("tr").filter({ hasText: "The Lark's Coffee House" });
  await expect(larksRow).toBeVisible();
  await expect(larksRow).toContainText(/admin_review_required/);
  await captureStep(page, "c3-v01-super-verification-dashboard.png");

  await larksRow.locator('input[name="reason"]').first().fill("Browser test — confirm sample insurance");
  await larksRow.getByRole("button", { name: /Override insurance/ }).click();
  await page.reload();
  await expect(page.locator("tr").filter({ hasText: "The Lark's Coffee House" })).toContainText(
    /auto_verified/,
  );
  await captureStep(page, "c3-v02-super-insurance-overridden-reload.png");
});

test("C3-V2 Super admin — audit records verification override", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/audit");
  await page.getByPlaceholder("Action prefix").fill("verification_admin_override");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(
    page.locator("ul li").filter({ hasText: /verification_admin_override/ }).first(),
  ).toBeVisible();
  await captureStep(page, "c3-v03-audit-verification-override.png");
});

test("C3-V3 Regional admin — override Gloucestershire case persists after reload", async ({
  page,
}) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin/verification");
  const row = page.locator("tr").filter({ hasText: "Cotswold Plumbing & Heating" });
  await expect(row).toBeVisible();
  await row.locator('input[name="reason"]').first().fill("Regional Gloucestershire browser confirmation");
  await row.getByRole("button", { name: /Override insurance/ }).click();
  await page.reload();
  await expect(row).toContainText(/auto_verified/);
  await captureStep(page, "c3-v04-regional-glos-override-reload.png");
});

test("C3-V4 Regional admin — denied acting on Oxfordshire verification case", async ({
  page,
}) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin/verification");
  const row = page.locator("tr").filter({ hasText: "Burford Craft Supplies" });
  await expect(row).toBeVisible();
  await row.locator('input[name="reason"]').first().fill("Regional must not apply this override");
  await row.getByRole("button", { name: /Override insurance/ }).click();
  await expect(page).toHaveURL(/access-denied/);
  await captureStep(page, "c3-v05-regional-denied-oxon-verification.png");

  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/verification");
  await expect(page.locator("tr").filter({ hasText: "Burford Craft Supplies" })).toContainText(
    /admin_review_required/,
  );
});

test("C3-V5 Moderator — denied verification administration", async ({ page }) => {
  await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin/verification");
  await expect(page).toHaveURL(/access-denied/);
  await captureStep(page, "c3-v06-moderator-denied-verification.png");
});

test("C3-P1 Super admin — membership plan price save, invalid value, restore", async ({
  page,
}) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await page.getByRole("heading", { name: /Membership plans/ }).scrollIntoViewIfNeeded();
  const freeForm = page
    .locator("form")
    .filter({ has: page.locator('input[name="pence"]') })
    .filter({ hasText: "Free" })
    .first();
  await expect(freeForm.getByText(/Current:/)).toContainText("£0");
  await captureStep(page, "c3-p01-membership-prices-initial.png");

  await freeForm.locator('input[name="pence"]').fill("123");
  await freeForm.getByRole("button", { name: "Save price" }).click();
  await expect(page.getByText(/Membership plan price saved for/)).toBeVisible();
  await page.reload();
  await expect(freeForm.getByText(/Current:/)).toContainText("£1");
  await captureStep(page, "c3-p02-membership-price-saved-reload.png");

  await freeForm.locator('input[name="pence"]').fill("-5");
  await freeForm.getByRole("button", { name: "Save price" }).click();
  await expect(page.getByText(/Enter a valid monthly price in pence/)).toBeVisible();
  await page.reload();
  await expect(freeForm.getByText(/Current:/)).toContainText("£1");

  await freeForm.locator('input[name="pence"]').fill("0");
  await freeForm.getByRole("button", { name: "Save price" }).click();
  await page.reload();
  await expect(freeForm.getByText(/Current:/)).toContainText("£0");
  await captureStep(page, "c3-p03-membership-price-restored.png");
});

test("C3-P2 Super admin — audit records plan price updates", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin/audit");
  await page.getByPlaceholder("Action prefix").fill("plan_price_updated");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(
    page.locator("ul li").filter({ hasText: /plan_price_updated/ }).first(),
  ).toBeVisible();
  await captureStep(page, "c3-p04-audit-plan-price.png");
});