/**
 * Stage C7 — cross-role journey verification (browser-only, local JSON).
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { businessesSection } from "./helpers/admin-businesses";
import { resetLocalStore } from "./helpers/reset-store";
import { setViewport } from "./helpers/viewports";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetLocalStore();
});

test("C7-R1 Resident — discover, search, enquiry persistence", async ({ page }) => {
  await page.goto("/");
  await page.goto("/search?q=plumbing&kinds=businesses");
  await expect(page.getByText(/Cotswold Plumbing/i)).toBeVisible();
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await page.locator("#serviceCategorySlug").selectOption("plumbing");
  await page.locator("#townSlug").selectOption("stow-on-the-wold");
  await page.locator("#description").fill("C7 journey test — boiler check");
  await page.locator("#contactName").fill("Jordan Resident");
  await page.locator("#contactEmail").fill("resident@demo.cotswoldsconnect.local");
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: /submit enquiry/i }).click();
  await expect(page.getByText(/thank you — your enquiry has been sent/i)).toBeVisible({
    timeout: 15_000,
  });
  await page.goto("/account/enquiries");
  await expect(page.getByText(/boiler check/i)).toBeVisible();
});

test("C7-R2 Business — dashboard, leads, forbidden admin", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
  await expect(page.locator("#tagline")).toBeVisible();
  await page.goto("/dashboard/leads");
  await expect(page.getByRole("heading", { name: /lead inbox/i })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/access-denied/);
});

test("C7-R3 Moderator — hub without verification admin", async ({ page }) => {
  await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByRole("link", { name: "Verification", exact: true })).toHaveCount(0);
  await page.goto("/admin/verification");
  await expect(page).toHaveURL(/access-denied/);
});

test("C7-R4 Regional — scoped businesses pagination", async ({ page }) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText(/Regional view/)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
});

test("C7-R5 Super admin — users, verification, audit", async ({ page }) => {
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await page.goto("/admin/verification");
  await expect(page.getByRole("heading", { name: /verification/i })).toBeVisible();
  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: /audit/i })).toBeVisible();
});

test("C7-R6 Property browse-only and deferred journeys documented", async ({ page }) => {
  await page.goto("/property");
  await expect(page.getByRole("link", { name: /submit|list your property/i })).toHaveCount(0);
  await page.goto("/forgot-password");
  await expect(page.getByRole("heading", { name: /password/i })).toBeVisible();
  await expect(page.getByLabel(/email/i)).toBeVisible();
});

test("C7-R7 Logout clears session", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  await page.getByRole("button", { name: /sign out/i }).click();
  await page.waitForURL((url) => new URL(url).pathname === "/");
  await page.goto("/account");
  await expect(page).toHaveURL(/login/);
});

test("C7-R8 Direct URL prohibition — regional denied super admin users directory", async ({
  page,
}) => {
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin/users");
  await expect(page).toHaveURL(/access-denied/);
});

test("C7-R9 Mobile resident menu at 390px", async ({ page }) => {
  await setViewport(page, "phone");
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/");
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("link", { name: /account/i })).toBeVisible();
});