// Candidate scanner: intentionally permissive (may emit false positives, never misses real classes).
// Unknown candidates are filtered out by the compiler in O(1).
const CANDIDATE_RE = /[a-zA-Z0-9_@[\]():./!#%&*+=,-]+/g;
// Whole `[...]` parts may hold anything but a space: `[&>svg]:p-1`, `content-['→']`.
const BRACKETED_RE = /(?:[a-zA-Z0-9_@():./!#%&*+=,-]|\[(?:[^\s[\]`]|\[[^\s[\]`]*\])*\])+/g;
// `class:underline={on}` in Svelte, `[class.underline]="on"` in Angular: the name stands behind `class`.
const NAMED_RE = /\bclass[.:]((?:[^\s=[\]"'`{}<>]|\[[^\s[\]]*\])+)/g;
const HAS_LETTER = /[a-zA-Z]/;

/** Extracts potential class name tokens from any source text (HTML, JSX, PHP, Markdown, etc.). */
export function scanText(source: string, out: Set<string> = new Set()): Set<string> {
  if (!source) return out;
  const add = (match: string): void => {
    let token = match;
    if (!token || !HAS_LETTER.test(token)) return;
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
    if (!token || token.length > 200 || !HAS_LETTER.test(token)) return;
    if (token.includes('://')) return;
    out.add(token);
  };
  for (const [match] of source.matchAll(CANDIDATE_RE)) add(match);
  // Only what looks like a class: not every list in a program.
  for (const [match] of source.matchAll(BRACKETED_RE)) if (/-\[|\]:/.test(match)) add(match);
  for (const [, name] of source.matchAll(NAMED_RE)) add(name as string);
  return out;
}

/** Scans multiple source strings and returns the combined candidate set. */
export function scanTexts(sources: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const source of sources) scanText(source, out);
  return out;
}

const CLASS_ATTR_RE = /\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/** The names written in `class="..."` and `className="..."`, with their places: only there is a word surely a class. */
export function classesIn(text: string): { name: string; start: number }[] {
  const out: { name: string; start: number }[] = [];
  for (const attr of text.matchAll(CLASS_ATTR_RE)) {
    const value = (attr[1] ?? attr[2]) as string;
    const valueStart = attr.index + attr[0].length - 1 - value.length;
    for (const m of value.matchAll(/\S+/g)) out.push({ name: m[0], start: valueStart + m.index });
  }
  return out;
}
