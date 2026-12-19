// Candidate scanner: intentionally permissive (may emit false positives, never misses real classes).
// Unknown candidates are filtered out by the compiler in O(1).
const CANDIDATE_RE = /[a-zA-Z0-9_@[\]():./!#%&*+=,-]+/g;
const HAS_LETTER = /[a-zA-Z]/;

/** Extracts potential class name tokens from any source text (HTML, JSX, PHP, Markdown, etc.). */
export function scanText(source: string, out: Set<string> = new Set()): Set<string> {
  if (!source) return out;
  for (const match of source.matchAll(CANDIDATE_RE)) {
    let token = match[0];
    if (!token || !HAS_LETTER.test(token)) continue;
    // Strip leading punctuation except `-` (negative), `[` (arbitrary property), `@` (container query), `!` (legacy important).
    while (token.length > 0 && /[.,;:'"(]/.test(token[0] as string)) {
      token = token.slice(1);
    }
    // Strip trailing punctuation that cannot end a valid class name (keep matching parens/brackets).
    while (token.length > 0 && /[,.;:'")]/.test(token[token.length - 1] as string)) {
      const last = token[token.length - 1];
      if ((last === ']' && token.includes('[')) || (last === ')' && token.includes('('))) break;
      token = token.slice(0, -1);
    }
    if (!token || token.length > 200 || !HAS_LETTER.test(token)) continue;
    if (token.includes('://')) continue;
    out.add(token);
  }
  return out;
}

/** Scans multiple source strings and returns the combined candidate set. */
export function scanTexts(sources: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const source of sources) scanText(source, out);
  return out;
}
