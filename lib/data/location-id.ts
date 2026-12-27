import { createHash } from "node:crypto";

/** Stable UUID-shaped id for fallback mode (matches DB after seed). */
export function locationIdFromSlug(slug: string): string {
  const hash = createHash("sha256").update(`cotswolds-connect:location:${slug}`).digest("hex");
  const part = hash.slice(0, 32);
  return `c${part.slice(0, 7)}-${part.slice(7, 11)}-4${part.slice(12, 15)}-8${part.slice(15, 18)}-${part.slice(18, 30)}`;
}