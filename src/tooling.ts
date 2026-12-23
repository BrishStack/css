import { compile } from './compile.js';
import { builtinComponent, componentNames } from './components.js';
import { createRegistry } from './utilities/index.js';

const BASE_CSS = '@import "@brishstack/css";';
const registry = createRegistry();
let allKnown: { name: string; kind: 'utility' | 'component' }[] | null = null;

function knownEntries(): { name: string; kind: 'utility' | 'component' }[] {
  if (!allKnown) {
    allKnown = [
      ...registry.list().map((name) => ({ name, kind: 'utility' as const })),
      ...componentNames().map((name) => ({ name, kind: 'component' as const })),
    ];
  }
  return allKnown;
}

export interface CompletionItem {
  label: string;
  kind: 'utility' | 'component';
}

export interface HoverInfo {
  className: string;
  kind: 'utility' | 'component';
  css: string;
}

export interface Diagnostic {
  className: string;
  start: number;
  end: number;
  message: string;
}

/**
 * Sorts a whitespace-separated class list in the engine's deterministic cascade order:
 * unknown custom classes first (original order), then component classes, then utilities
 * ordered by layer, property order, and variant weight.
 */
export function sortClasses(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const tokens = trimmed.split(/\s+/);
  if (tokens.length <= 1) return tokens[0] ?? '';

  const { classes } = compile(BASE_CSS, { candidates: tokens });
  const order = new Map<string, number>();
  for (let i = 0; i < classes.length; i++) {
    order.set(classes[i] as string, i);
  }

  const unknown: string[] = [];
  const known: { token: string; rank: number }[] = [];
  for (const token of tokens) {
    const rank = order.get(token);
    if (rank === undefined) unknown.push(token);
    else known.push({ token, rank });
  }
  known.sort((a, b) => a.rank - b.rank);
  return [...unknown, ...known.map((k) => k.token)].join(' ');
}

/** Returns utility and component completions matching `prefix` from the registry. */
export function getCompletions(prefix = '', limit = 50): CompletionItem[] {
  const out: CompletionItem[] = [];
  for (const entry of knownEntries()) {
    if (prefix && !entry.name.startsWith(prefix)) continue;
    out.push({ label: entry.name, kind: entry.kind });
    if (out.length >= limit) break;
  }
  return out;
}

/** Returns compiled CSS preview info for a utility or component class, or `null` if unknown. */
export function getHover(className: string): HoverInfo | null {
  const name = className.trim();
  if (!name) return null;
  const { css, classes } = compile(BASE_CSS, { candidates: [name] });
  if (!classes.includes(name)) return null;
  const kind = builtinComponent(name) ? 'component' : 'utility';
  const layer = kind === 'component' ? '@layer bs.components' : '@layer bs.utilities';
  return { className: name, kind, css: css.slice(css.indexOf(layer)).trim() };
}

const CLASS_ATTR_RE = /\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/** Scans HTML/JSX `class`/`className` attributes and reports unknown classes with suggestions. */
export function getDiagnostics(text: string): Diagnostic[] {
  const out: Diagnostic[] = [];
  for (const attr of text.matchAll(CLASS_ATTR_RE)) {
    const isDouble = attr[1] !== undefined;
    const value = (isDouble ? attr[1] : attr[2]) as string;
    const valueStart = attr.index + attr[0].indexOf(isDouble ? '"' : "'") + 1;
    for (const m of value.matchAll(/\S+/g)) {
      const token = m[0];
      const { warnings } = compile(BASE_CSS, { candidates: [token] });
      if (warnings.length > 0) {
        const start = valueStart + m.index;
        out.push({
          className: token,
          start,
          end: start + token.length,
          message: warnings[0] as string,
        });
      }
    }
  }
  return out;
}
