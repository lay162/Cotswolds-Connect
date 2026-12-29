#!/usr/bin/env node
/**
 * C6 Lighthouse sample (accessibility + performance + best-practices) against running dev server.
 * Usage: PLAYWRIGHT_E2E=1 node scripts/ci-prepare-local-store.mjs && npx next dev -p 3853 -H 127.0.0.1 &
 *        node scripts/lighthouse-c6.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const port = Number(process.env.LH_PORT ?? 3853);
const base = `http://127.0.0.1:${port}`;
const outDir = process.env.C6_LIGHTHOUSE_DIR ?? "/opt/cursor/artifacts/c6-lighthouse";
mkdirSync(outDir, { recursive: true });

const paths = ["/", "/login", "/business", "/legal/privacy"];

const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless", "--no-sandbox"] });
const opts = {
  logLevel: "error",
  output: "json",
  onlyCategories: ["accessibility", "performance", "best-practices", "seo"],
  port: chrome.port,
};

const summary = [];

for (const path of paths) {
  const url = `${base}${path}`;
  const runner = await lighthouse(url, opts);
  const lhr = runner.lhr;
  const scores = Object.fromEntries(
    Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]),
  );
  summary.push({ url, scores });
  writeFileSync(join(outDir, `lh-${path.replace(/\//g, "_") || "home"}.json`), runner.report);
}

await chrome.kill();
writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));