/**
 * Stage C5 — responsive layout, navigation, forms, dashboards, basic a11y, PWA metadata.
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { businessesSection } from "./helpers/admin-businesses";
import { assertBusinessesTableHorizontalScrollWithStickyActions } from "./helpers/admin-table-scroll";
import { assertContentImagesHaveMeaningfulAlt } from "./helpers/image-alt";
import { pngDimensions } from "./helpers/png-dimensions";
import { captureC5, ensureC5ScreenshotDir } from "./helpers/screenshots-c5";
import { resetLocalStore } from "./helpers/reset-store";
import { assertPageNoHorizontalOverflow, setViewport } from "./helpers/viewports";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  resetLocalStore();
  ensureC5ScreenshotDir();
});

test("C5.1 PWA manifest, icons, and metadata", async ({ page, request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const json = (await manifest.json()) as {
    name: string;
    display: string;
    start_url: string;
    icons: { src: string; sizes: string; type: string }[];
  };
  expect(json.name).toContain("Cotswolds");
  expect(json.display).toBe("standalone");
  expect(json.start_url).toBe("/");

  const sizesNeeded = ["192x192", "512x512"];
  for (const size of sizesNeeded) {
    const entry = json.icons.find((i) => i.sizes === size);
    expect(entry, `manifest missing ${size} icon`).toBeTruthy();
    const res = await request.get(entry!.src);
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["content-type"] ?? "").toContain("image/png");
    const dims = pngDimensions(Buffer.from(await res.body()));
    const [w, h] = size.split("x").map(Number);
    expect(dims.width).toBe(w);
    expect(dims.height).toBe(h);
  }

  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await captureC5(page, "c5-01-manifest-link-home.png");
});

test("C5.2 Skip link moves focus to #main-content", async ({ page }) => {
  await setViewport(page, "desktop");
  await page.goto("/");
  const skip = page.getByRole("link", { name: /skip to main content/i });
  await skip.focus();
  await expect(skip).toBeVisible();
  await captureC5(page, "c5-02-skip-link-focused.png");
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main-content/);
  await expect(page.locator("#main-content")).toBeFocused();
  await captureC5(page, "c5-03-main-content-focused.png");
});

test("C5.3 Desktop — resident account and service form accessibility", async ({ page }) => {
  await setViewport(page, "desktop");
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByLabel(/display name/i)).toBeVisible();
  await page.goto("/services/request");
  await expect(page.getByLabel(/service type/i)).toBeVisible();
  await expect(page.getByLabel(/describe what you need/i)).toBeVisible();
  await captureC5(page, "c5-04-desktop-resident-forms.png");
});

test("C5.4 Desktop — super admin hub and users directory", async ({ page }) => {
  await setViewport(page, "desktop");
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByLabel(/search queues/i)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "Platform users" })).toBeVisible();
  await captureC5(page, "c5-05-desktop-admin-users.png");
});

test("C5.5 Tablet — regional admin navigation and businesses", async ({ page }) => {
  await setViewport(page, "tablet");
  await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByText(/Regional view/)).toBeVisible();
  await expect(businessesSection(page).locator("table")).toBeVisible();
  await expect(page.getByText(/Page 1 of 2/)).toBeVisible();
  await captureC5(page, "c5-06-tablet-regional-admin.png");
});

test("C5.6 Tablet — business dashboard profile form", async ({ page }) => {
  await setViewport(page, "tablet");
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.locator("#tagline")).toBeVisible();
  await page.goto("/dashboard/events");
  await expect(page.getByLabel(/title/i).first()).toBeVisible();
  await captureC5(page, "c5-07-tablet-business-dashboard.png");
});

test("C5.7 Phone — mobile navigation sheet open", async ({ page }) => {
  await setViewport(page, "phone");
  await page.goto("/");
  await assertPageNoHorizontalOverflow(page);
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Business Directory" })).toBeVisible();
  await captureC5(page, "c5-08-phone-mobile-nav-open.png");
});

test("C5.8 Phone — search form", async ({ page }) => {
  await setViewport(page, "phone");
  await page.goto("/search?q=plumbing&kinds=businesses");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByLabel(/keywords/i)).toBeVisible();
  await captureC5(page, "c5-09-phone-search-results.png");
});

test("C5.9 Phone — join form labels", async ({ page }) => {
  await setViewport(page, "phone");
  await page.context().clearCookies();
  await page.goto("/join");
  await assertPageNoHorizontalOverflow(page);
  await expect(page.getByRole("heading", { name: "Resident acquisition" })).toBeVisible();
  await expect(page.getByLabel(/^email$/i)).toBeVisible();
  await captureC5(page, "c5-10-phone-join.png");
});

test("C5.11 Phone — super admin Businesses table scroll and sticky Actions", async ({
  page,
}) => {
  await setViewport(page, "phone");
  await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
  await assertPageNoHorizontalOverflow(page);
  await businessesSection(page).scrollIntoViewIfNeeded();
  await assertBusinessesTableHorizontalScrollWithStickyActions(page);
  await captureC5(page, "c5-11-phone-super-admin-businesses-scrolled.png");
});

test("C5.10 Phone — resident signed-in mobile menu", async ({ page }) => {
  await setViewport(page, "phone");
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/");
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("link", { name: /account/i })).toBeVisible();
  await captureC5(page, "c5-12-phone-resident-menu-account.png");
});

test("C5.12 Meaningful alt on directory and business profile photos", async ({ page }) => {
  await page.goto("/business");
  await expect(page.locator("main ul img").first()).toBeVisible();
  await assertContentImagesHaveMeaningfulAlt(page, page.locator("main"));

  await page.goto("/business/cotswold-plumbing-heating");
  await expect(page.locator("article img").first()).toBeVisible();
  await assertContentImagesHaveMeaningfulAlt(page, page.locator("article"));
});