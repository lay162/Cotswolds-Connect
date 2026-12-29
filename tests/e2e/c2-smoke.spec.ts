import { expect, test } from "@playwright/test";
import { resetLocalStore } from "./helpers/reset-store";

test.beforeAll(() => {
  resetLocalStore();
});

const DEMO_PASSWORD = "CotswoldsDemo123!";

async function login(
  page: import("@playwright/test").Page,
  email: string,
  next = "/account",
) {
  await page.context().clearCookies();
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(DEMO_PASSWORD);
  await Promise.all([
    page.waitForURL(new RegExp(next.replace(/\//g, "\\/") + "(\\?|$)"), {
      timeout: 25_000,
    }),
    page.getByRole("button", { name: /sign in/i }).click(),
  ]);
}

test("C2 smoke — roles, queues, approval, validation (desktop)", async ({ page }) => {
  await login(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText(/Regional view/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Business applications/ })).toContainText("(1)");
  await expect(page.getByText("Burford Artisan Prints")).toHaveCount(0);

  await login(page, "moderator@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText(/Moderator hub/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Verification" })).toHaveCount(0);
  await page.goto("/admin/verification");
  await expect(page).toHaveURL(/access-denied/);

  await login(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText("Needs attention")).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: /business application/ }).first(),
  ).toContainText("2");
  await expect(page.getByRole("heading", { name: /Business applications/ })).toContainText("(2)");

  await login(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await page.getByRole("button", { name: /submit enquiry/i }).click();
  const status = page.getByRole("status").first();
  await expect(status).toBeVisible();
  await expect(status).not.toHaveText(/^Check the form fields\.$/);

  await login(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await page.locator("#applications").getByRole("button", { name: "Approve" }).first().click();
  await expect(page.getByRole("heading", { name: /Business applications/ })).toContainText("(1)");
});

test("C4 — join redirect when signed in", async ({ page }) => {
  await login(page, "resident@demo.cotswoldsconnect.local", "/account");
  await page.goto("/join");
  await expect(page).toHaveURL(/\/account\?notice=already-signed-in/);
  await expect(page.getByRole("status")).toContainText(/already signed in/i);
});

test("C3 — super admin user directory", async ({ page }) => {
  await login(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page).toHaveURL(/\/admin\/users/);
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
});

test("C2 smoke — mobile admin layout (read-only)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "moderator@demo.cotswoldsconnect.local", "/admin");
  await expect(page.getByText(/Moderator hub/)).toBeVisible();
  await expect(page.locator("table").first()).toBeVisible();
});