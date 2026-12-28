import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

export const C5_SCREENSHOT_DIR =
  process.env.C5_SCREENSHOT_DIR ?? "/opt/cursor/artifacts/c5-verification";

export function ensureC5ScreenshotDir(): void {
  mkdirSync(C5_SCREENSHOT_DIR, { recursive: true });
}

export async function captureC5(page: Page, fileName: string): Promise<string> {
  ensureC5ScreenshotDir();
  const path = join(C5_SCREENSHOT_DIR, fileName);
  await page.screenshot({ path, fullPage: true });
  return path;
}