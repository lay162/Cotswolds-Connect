import type { Page } from "@playwright/test";

export const DEMO_PASSWORD = "CotswoldsDemo123!";

export async function loginAs(
  page: Page,
  email: string,
  next = "/account",
): Promise<void> {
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