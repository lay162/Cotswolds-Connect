import { expect, type Page } from "@playwright/test";

/**
 * Content images must have non-empty alt text. Decorative images use aria-hidden on SVG
 * or are omitted from this check via selector scope.
 */
export async function assertContentImagesHaveMeaningfulAlt(
  page: Page,
  scope: ReturnType<Page["locator"]>,
): Promise<void> {
  const images = scope.locator("img");
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const img = images.nth(i);
    const alt = (await img.getAttribute("alt")) ?? "";
    const src = (await img.getAttribute("src")) ?? "";
    expect(alt.trim().length, `Image ${src || i} missing meaningful alt`).toBeGreaterThan(8);
    expect(alt.toLowerCase(), `Alt looks placeholder for ${src}`).not.toMatch(
      /^(image|photo|placeholder|logo)$/i,
    );
  }
}