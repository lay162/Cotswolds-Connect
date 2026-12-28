export function matchesHubSearch(q: string, ...haystacks: (string | undefined)[]): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return haystacks.some((h) => h?.toLowerCase().includes(needle));
}

export const ADMIN_BUSINESS_PAGE_SIZE = 8;