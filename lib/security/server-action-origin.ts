import { headers } from "next/headers";

/**
 * Reject cross-site POSTs to server actions when browsers send Sec-Fetch-Site.
 * Same-origin and same-site navigations (none) are allowed.
 */
export async function assertSafeServerActionOrigin(): Promise<void> {
  const h = await headers();
  const site = h.get("sec-fetch-site");
  if (!site) return;
  if (site === "same-origin" || site === "none") return;
  throw new Error("Forbidden");
}