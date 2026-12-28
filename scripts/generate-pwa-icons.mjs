/**
 * Generates brand PWA / store PNG icons (run once after clone: npm run icons:generate).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "icons");
mkdirSync(outDir, { recursive: true });

const bg = "#1e4d3f";
const fg = "#f5f1e8";

async function makeIcon(size) {
  const fontSize = Math.round(size * 0.45);
  const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" rx="${Math.round(size * 0.16)}" fill="${bg}"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
    font-family="system-ui, sans-serif" font-weight="700" font-size="${fontSize}" fill="${fg}">C</text>
</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

for (const size of [192, 512, 1024]) {
  const buf = await makeIcon(size);
  const path = join(outDir, `icon-${size}.png`);
  writeFileSync(path, buf);
  console.log(`Wrote ${path} (${buf.length} bytes)`);
}