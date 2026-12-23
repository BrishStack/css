import { createEngine } from './engine.js';

export type UrlPolicy = string[] | ((url: string) => boolean);

export interface RuntimeOptions {
  /** Base stylesheet containing `@import "@brishstack/css"` and optional `@theme`/`@utility`/`@component`. */
  css?: string;
  /** Target document or shadow root to attach the constructed stylesheet to. Defaults to `document`. */
  root?: Document | ShadowRoot;
  /** Watch the DOM with a `MutationObserver` for added elements and class changes. Defaults to `true`. */
  observe?: boolean;
  /** URL allow-list for arbitrary `url(...)` values. Off by default (blocks all `url()`). */
  allowedUrls?: UrlPolicy;
  /** Maximum distinct classes kept by the runtime to bound memory on untrusted pages. Defaults to `4096`. */
  maxClasses?: number;
  /** Maximum length of a single class token. Defaults to `200`. */
  maxClassLength?: number;
  /** Classes already rendered by the server (warm-up); tracked without duplicating rules. */
  initialClasses?: Iterable<string>;
  /** Strategy for `dark:*` utilities: `'media'` (default, `prefers-color-scheme`) or `'class'` (`.dark` selector). */
  darkMode?: 'media' | 'class';
}

export interface RuntimeHandle {
  /** The constructed stylesheet adopted by `root`. */
  sheet: CSSStyleSheet;
  /** Adds candidate classes and flushes the stylesheet immediately. */
  update(classes: Iterable<string>): void;
  /** Scans an element/subtree for `class` attributes and flushes any new safe classes. */
  scan(node?: ParentNode): void;
  /** All classes currently accepted by the runtime. */
  readonly classes: ReadonlySet<string>;
  /** Stops observing the DOM and detaches the constructed stylesheet. */
  destroy(): void;
}

const URL_FN_RE = /\b(?:url|src)\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi;
// These take a URL as a bare string, with no `url(`: `image-set("https://...")`.
const STRING_URL_FN_RE = /(?:-webkit-)?(?:image-set|cross-fade|image)\(/i;
const QUOTED_RE = /"([^"]*)"|'([^']*)'/g;

/** An entry matches the URL itself, or a prefix of it that ends at `/`, `?` or `#` (so `https://a.com` is not `https://a.com.evil.net`). */
function matchesPrefix(raw: string, prefix: string): boolean {
  if (raw === prefix) return true;
  if (!raw.startsWith(prefix)) return false;
  return prefix.endsWith('/') || '/?#'.includes(raw.charAt(prefix.length));
}

/**
 * Checks whether all URLs inside a class candidate are permitted by `allowedUrls`: `url()` and
 * `src()` arguments, and the quoted strings of `image-set()`, `cross-fade()` and `image()`.
 * Safe by default: when `allowedUrls` is omitted, any candidate containing one of them is rejected.
 */
export function isUrlAllowed(candidate: string, allowedUrls?: UrlPolicy): boolean {
  const refs: string[] = [];
  let found = false;
  for (const match of candidate.matchAll(URL_FN_RE)) {
    found = true;
    refs.push((match[1] ?? match[2] ?? match[3] ?? '').trim());
  }
  if (STRING_URL_FN_RE.test(candidate)) {
    found = true;
    for (const match of candidate.matchAll(QUOTED_RE)) refs.push((match[1] ?? match[2] ?? '').trim());
  }
  // A `url(` the pattern above could not read (malformed) is still a URL: reject it.
  if (!found && !/(?:url|src)\s*\(/i.test(candidate)) return true;
  if (!allowedUrls || refs.length === 0) return false;
  for (const raw of refs) {
    if (!raw || /^(?:javascript|vbscript):/i.test(raw)) return false;
    const ok =
      typeof allowedUrls === 'function' ? allowedUrls(raw) : allowedUrls.some((prefix) => matchesPrefix(raw, prefix));
    if (!ok) return false;
  }
  return true;
}

function readElementClasses(el: Element, out: string[]): void {
  const cls = el.getAttribute?.('class');
  if (!cls) return;
  for (const token of cls.split(/\s+/)) {
    if (token) out.push(token);
  }
}

function collectSubtreeClasses(node: ParentNode, out: string[]): void {
  if ('getAttribute' in node && typeof (node as Element).getAttribute === 'function') {
    readElementClasses(node as Element, out);
  }
  if ('querySelectorAll' in node) {
    for (const el of node.querySelectorAll('[class]')) {
      readElementClasses(el, out);
    }
  }
}

/**
 * Starts the safe browser runtime:
 * - attaches one constructed `CSSStyleSheet` via `adoptedStyleSheets`;
 * - styles classes already in the DOM synchronously (no flash when loaded in `<head>`);
 * - observes DOM mutations and batches updates via `queueMicrotask`;
 * - blocks `url()` by default unless explicitly permitted via `allowedUrls`;
 * - bounds memory via `maxClasses` and `maxClassLength`.
 */
export function startRuntime(options: RuntimeOptions = {}): RuntimeHandle {
  const root = options.root ?? document;
  const baseCss = options.css ?? '@import "@brishstack/css";';
  const css =
    options.darkMode === 'class' && !/@(?:custom-variant|variant)\s+dark\b/.test(baseCss)
      ? `${baseCss}\n@custom-variant dark (&:where(.dark, .dark *));`
      : baseCss;
  const maxClasses = options.maxClasses ?? 4096;
  const maxClassLength = options.maxClassLength ?? 200;
  const allowedUrls = options.allowedUrls;
  const engine = createEngine(css);

  const sheet = new CSSStyleSheet();
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];

  const seen = new Set<string>();
  const warmed = new Set<string>(options.initialClasses ?? []);
  let scheduled = false;
  let destroyed = false;

  const accept = (token: string): boolean => {
    if (!token || token.length > maxClassLength) return false;
    if (seen.has(token) || warmed.has(token)) return false;
    if (seen.size >= maxClasses) return false;
    if (!isUrlAllowed(token, allowedUrls)) return false;
    seen.add(token);
    return true;
  };

  const flush = (): void => {
    if (destroyed || seen.size === 0) return;
    const { css: compiled } = engine.build(seen, { minify: true });
    sheet.replaceSync(compiled);
  };

  const enqueue = (tokens: Iterable<string>): void => {
    let added = false;
    for (const t of tokens) {
      if (accept(t)) added = true;
    }
    if (!added) return;
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        flush();
      });
    }
  };

  const update = (classes: Iterable<string>): void => {
    let added = false;
    for (const t of classes) {
      if (accept(t)) added = true;
    }
    if (added) flush();
  };

  const scan = (node: ParentNode = root): void => {
    const found: string[] = [];
    collectSubtreeClasses(node, found);
    update(found);
  };

  // Synchronous initial pass so classes present before first paint are styled immediately.
  scan(root);

  let observer: MutationObserver | null = null;
  if (options.observe !== false && typeof MutationObserver !== 'undefined') {
    const target: Node = 'documentElement' in root && root.documentElement ? root.documentElement : root;
    observer = new MutationObserver((records) => {
      const batch: string[] = [];
      for (const rec of records) {
        if (rec.type === 'attributes' && rec.target instanceof Element) {
          readElementClasses(rec.target, batch);
        } else if (rec.type === 'childList') {
          for (const added of rec.addedNodes) {
            if (added instanceof Element) collectSubtreeClasses(added, batch);
          }
        }
      }
      if (batch.length > 0) enqueue(batch);
    });
    observer.observe(target, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  }

  return {
    sheet,
    update,
    scan,
    get classes(): ReadonlySet<string> {
      return seen;
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      observer?.disconnect();
      observer = null;
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== sheet);
    },
  };
}
