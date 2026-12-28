import { expect, type Page } from "@playwright/test";
import { businessesSection } from "./admin-businesses";

export function businessesTableScroller(page: Page) {
  return businessesSection(page).locator(".overflow-x-auto").first();
}

/** Scroll the Businesses admin table horizontally and assert the sticky Actions column stays usable. */
export async function assertBusinessesTableHorizontalScrollWithStickyActions(
  page: Page,
): Promise<void> {
  const wrap = businessesTableScroller(page);
  await expect(wrap).toBeVisible();
  const before = await wrap.evaluate((el) => ({
    scroll: el.scrollWidth,
    client: el.clientWidth,
  }));
  expect(before.scroll, "Businesses table should be wider than its viewport").toBeGreaterThan(
    before.client + 8,
  );

  await wrap.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });

  const firstRowActions = businessesSection(page).locator("tbody tr").first().locator("td").last();
  await expect(firstRowActions.locator("a, button").first()).toBeVisible();

  const stickyCheck = await firstRowActions.evaluate((cell) => {
    const rect = cell.getBoundingClientRect();
    const style = window.getComputedStyle(cell);
    return {
      right: rect.right,
      viewport: window.innerWidth,
      position: style.position,
    };
  });
  expect(stickyCheck.position).toBe("sticky");
  expect(stickyCheck.right).toBeLessThanOrEqual(stickyCheck.viewport + 2);
  expect(stickyCheck.right).toBeGreaterThan(stickyCheck.viewport * 0.5);
}