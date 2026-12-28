import type { Page } from "@playwright/test";

export const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 390, height: 844 },
} as const;

export async function setViewport(
  page: Page,
  key: keyof typeof VIEWPORTS,
): Promise<void> {
  await page.setViewportSize(VIEWPORTS[key]);
}

export async function assertPageNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 2,
  );
  if (overflow) {
    throw new Error("Page-level horizontal overflow at current viewport");
  }
}