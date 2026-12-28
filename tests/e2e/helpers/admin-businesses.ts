import type { Page } from "@playwright/test";

export function businessesSection(page: Page) {
  return page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: /^Businesses\s*\(/ }) })
    .first();
}

export async function businessRowLabels(page: Page): Promise<string[]> {
  const section = businessesSection(page);
  const rows = section.locator("tbody tr");
  const count = await rows.count();
  const labels: string[] = [];
  for (let i = 0; i < count; i++) {
    labels.push((await rows.nth(i).locator("td").first().innerText()).split("\n")[0].trim());
  }
  return labels;
}

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  if (overflow) {
    throw new Error("Unexpected horizontal overflow at current viewport");
  }
}