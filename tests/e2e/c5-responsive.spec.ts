/**
 * Stage C5 — responsive layout, navigation, forms, dashboards, basic a11y, PWA metadata.
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { businessesSection } from "./helpers/admin-businesses";
import { captureC5, ensureC5ScreenshotDir } from "./helpers/screenshots-c5";
import { assertPageNoHorizontalOverflow, setViewport } from "./helpers/viewports";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  ensureC5ScreenshotDir();
});

test("C5.1 PWA manifest and install metadata", async ({ page, request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const json = (await manifest.json()) as {
    name: string;
    display: string;
    start_url: string;
  };
  expect(json.name).toContain("Cotswolds");
  expect(json.display).toBe("standalone");
  expect(json.start_url).toBe("/");

  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await captureC5(page, "c5-01-pwa-metadata.png");
});

test("C5.2 Skip link and main landmark", async ({ page }) => {
  await setViewport(page, "desktop");
  await page.goto("/");
  const skip = page.getByRole("link", { name: /skip to main content/i });
  await skip.focus();
  await expect(skip).toBeVisible();
  await skip.click();
  await expect(page).toHaveURL(/#main-content/);
  await captureC5(page, "c5-02-skip-to-main.png");
});

test("C5.3 Desktop — resident account and service form accessibility", async ({ page }) => {
  await setViewport(page, "desktop");
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByLabel(/display name/i)).toBeVisible();
  await page.goto("/services/request");
  await expect(page.getByLabel(/service type/i)).toBeVisible();
  await expect(page.getByLabel(/describe what you need/i)).toBeVisible();
  await captureC5(page, "c5-03-desktop-resident-forms.png");
});

test("C5.4 Desktop — super admin hub and users directory", async ({ page }) => {
  await setViewport(page, "desktop");
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByLabel(/search queues/i)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await captureC5(page, "c5-04-desktop-admin.png");
});

test("C5.5 Tablet — regional admin navigation and businesses", async ({ page }) => {
  await setViewport(page, "tablet");
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByText(/Regional view/)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
  await expect(page.getByText(/Page 1 of 2/)).toBeVisible();
  await captureC5(page, "c5-05-tablet-regional-admin.png");
});

test("C5.6 Tablet — business dashboard profile form", async ({ page }) => {
  await setViewport(page, "tablet");
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.locator("#tagline")).toBeVisible();
  await page.goto("/dashboard/events");
  await expect(page.getByLabel(/title/i).first()).toBeVisible();
  await captureC5(page, "c5-06-tablet-business-dashboard.png");
});

test("C5.7 Phone — public mobile nav and search", async ({ page }) => {
  await setViewport(page, "phone");
  await page.goto("/");
  await assertPageNoHorizontalOverflow(page);
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Business Directory" })).toBeVisible();
  await page.goto("/search?q=plumbing&kinds=businesses");
  await expect(page.getByLabel(/keywords/i)).toBeVisible();
  await captureC5(page, "c5-07-phone-nav-search.png");
});

test("C5.8 Phone — join form and primary heading", async ({ page }) => {
  await setViewport(page, "phone");
  await page.context().clearCookies();
  await page.goto("/join");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByRole("heading", { name: "Resident acquisition" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Join the community" })).toBeVisible();
  await expect(page.getByLabel(/^email$/i)).toBeVisible();
  await expect(page.getByLabel(/password/i).first()).toBeVisible();
  await captureC5(page, "c5-08-phone-join.png");
});

test("C5.9 Phone — moderator hub table scroll without page overflow", async ({ page }) => {
  await setViewport(page, "phone");
  await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  const tableWrap = page.locator(".overflow-x-auto").first();
  await expect(tableWrap).toBeVisible();
  const sizes = await tableWrap.evaluate((el) => ({
    scroll: el.scrollWidth,
    client: el.clientWidth,
  }));
  expect(sizes.scroll).toBeGreaterThanOrEqual(sizes.client);
  await captureC5(page, "c5-09-phone-moderator-admin-table.png");
});

test("C5.10 Phone — resident signed-in header account affordance", async ({ page }) => {
  await setViewport(page, "phone");
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/");
  await assertPageNoHorizontalOverflow(page);
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("link", { name: /account/i })).toBeVisible();
  await captureC5(page, "c5-10-phone-resident-menu.png");
});