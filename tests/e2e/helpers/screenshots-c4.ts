import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

export const C4_SCREENSHOT_DIR =
  process.env.C4_SCREENSHOT_DIR ?? "/opt/cursor/artifacts/c4-verification";

export function ensureC4ScreenshotDir(): void {
  mkdirSync(C4_SCREENSHOT_DIR, { recursive: true });
}

export async function captureC4(page: Page, fileName: string): Promise<string> {
  ensureC4ScreenshotDir();
  const path = join(C4_SCREENSHOT_DIR, fileName);
  await page.screenshot({ path, fullPage: true });
  return path;
}