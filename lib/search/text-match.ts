/** Normalize for case- and punctuation-insensitive search. */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      const val =
        a[i - 1] === b[j - 1]
          ? row[j - 1]
          : Math.min(row[j] + 1, row[j - 1] + 1, prev + 1);
      row[j - 1] = prev;
      prev = val;
    }
    row[b.length] = prev;
  }
  return row[b.length];
}

function tokenMatchesHaystack(token: string, haystackWords: string[]): boolean {
  if (token.length < 2) return false;
  for (const word of haystackWords) {
    if (word.includes(token) || token.includes(word)) return true;
    if (token.length >= 4 && word.length >= 4) {
      if (word.startsWith(token) || token.startsWith(word)) return true;
      if (levenshtein(token, word) <= 1) return true;
    }
  }
  return false;
}

/** Higher score = better match. Returns 0 if query does not match. */
export function scoreSearchMatch(haystack: string, query: string): number {
  const q = normalizeSearchText(query);
  if (!q) return 1;
  const h = normalizeSearchText(haystack);
  if (!h) return 0;
  if (h.includes(q)) return 100 + q.length;

  const tokens = q.split(" ").filter((t) => t.length >= 2);
  if (tokens.length === 0) return 0;
  const words = h.split(" ");
  let score = 0;
  for (const token of tokens) {
    if (!tokenMatchesHaystack(token, words)) return 0;
    score += 10 + token.length;
  }
  return score;
}

export function matchesSearchQuery(haystack: string, query: string): boolean {
  return scoreSearchMatch(haystack, query) > 0;
}