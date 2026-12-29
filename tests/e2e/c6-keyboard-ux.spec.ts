/**
 * Stage C6 — keyboard focus, landmarks, status messages, broken primary controls.
 */
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { resetLocalStore } from "./helpers/reset-store";
import { setViewport } from "./helpers/viewports";

test.beforeAll(() => {
  resetLocalStore();
});

test("C6-K1 Skip link and main landmark via keyboard", async ({ page }) => {
  await setViewport(page, "desktop");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip to main content/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await expect(page.locator("main#main-content")).toHaveCount(1);
});

test("C6-K2 Login form labels and focusable submit", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel(/^email$/i)).toBeVisible();
  await expect(page.getByLabel(/^password$/i)).toBeVisible();
  const submit = page.getByRole("button", { name: /sign in/i });
  await submit.focus();
  await expect(submit).toBeFocused();
});

test("C6-K3 Mobile menu opens with keyboard", async ({ page }) => {
  await setViewport(page, "phone");
  await page.goto("/");
  const menu = page.getByRole("button", { name: /open menu/i });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
});

test("C6-K4 Service validation exposes field errors", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await page.getByRole("button", { name: /submit enquiry/i }).click();
  await expect(
    page.locator(":invalid, [aria-invalid='true'], [role='alert']").first(),
  ).toBeVisible();
});

test("C6-K5 Primary public nav links resolve (sample)", async ({ page }) => {
  await setViewport(page, "desktop");
  await page.goto("/");
  for (const label of ["Business Directory", "Local News", "Community"]) {
    const link = page.getByRole("navigation", { name: "Primary" }).getByRole("link", {
      name: label,
    });
    const href = await link.getAttribute("href");
    if (!href) throw new Error(`Missing href for ${label}`);
    const res = await page.request.get(href);
    expect(res.status(), href).toBeLessThan(400);
  }
});