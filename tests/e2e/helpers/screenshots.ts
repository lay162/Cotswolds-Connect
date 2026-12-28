import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

export const C3_SCREENSHOT_DIR =
  process.env.C3_SCREENSHOT_DIR ?? "/opt/cursor/artifacts/c3-verification";

export function ensureScreenshotDir(): void {
  mkdirSync(C3_SCREENSHOT_DIR, { recursive: true });
}

export async function captureStep(page: Page, fileName: string): Promise<string> {
  ensureScreenshotDir();
  const path = join(C3_SCREENSHOT_DIR, fileName);
  await page.screenshot({ path, fullPage: true });
  return path;
}