import { execSync } from "node:child_process";
import path from "node:path";

/** Reset `data/local/store.json` to seed; server reads disk each request when `PLAYWRIGHT_E2E=1`. */
export function resetLocalStore(): void {
  const root = path.resolve(__dirname, "../../..");
  execSync("node scripts/ci-prepare-local-store.mjs", { cwd: root, stdio: "pipe" });
}