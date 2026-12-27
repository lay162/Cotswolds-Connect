/** Allow only same-site relative paths (blocks open redirects). */
export function safeRedirectPath(next: string | null | undefined): string {
  if (!next || typeof next !== "string") return "/";
  const path = next.trim();
  if (!path.startsWith("/") || path.startsWith("//")) return "/";
  if (path.includes("://") || path.includes("\\")) return "/";
  return path;
}