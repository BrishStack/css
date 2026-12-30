// Reading files for the CLI, the Vite plugin and editors. The engine itself never touches the disk.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, relative, resolve } from 'node:path';
import { ENTRY, parseImport, scan, TAILWIND_COLORS } from './config.js';

const SCAN_EXTS = new Set(
  '.html .htm .js .jsx .ts .tsx .mjs .cjs .php .vue .svelte .md .mdx .astro .erb .twig'.split(' '),
);

const isFile = (path: string): boolean => {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
};

/** What is in a folder: nothing when it may not be read, as the data of a database beside the source. */
const entriesOf = (folder: string) => {
  try {
    return readdirSync(folder, { withFileTypes: true });
  } catch {
    return [];
  }
};

/** Every file under `target` that may hold class names. A folder named by the caller is always read. */
export function collectFiles(target: string, extensions = SCAN_EXTS, out: string[] = []): string[] {
  if (!existsSync(target)) return out;
  const st = statSync(target);
  if (st.isFile()) {
    out.push(target);
    return out;
  }
  if (!st.isDirectory()) return out;
  for (const entry of entriesOf(target)) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    const full = resolve(target, entry.name);
    if (entry.isDirectory()) collectFiles(full, extensions, out);
    // A link may lead to something that never ends, such as a device.
    else if (extensions.has(extname(entry.name)) && isFile(full)) out.push(full);
  }
  return out;
}

export interface Inlined {
  /** The stylesheet with our own imported files written into it. */
  css: string;
  /** What the imported files' `@source` rules name, as absolute paths. */
  sources: string[];
  /** The imported files. */
  files: string[];
}

const OURS = /^@(?:theme|source|base|components?|utilit(?:y|ies)|variants?|custom-variant)\b/i;

function locate(path: string, from: string): string | null {
  // Two slashes of either kind are another computer on Windows, and a look at it already signs in there.
  if (/^(?:[a-z]+:|[\\/]{2})/i.test(path)) return null;
  const near = resolve(dirname(from), path);
  if (/^\.{0,2}\//.test(path)) return isFile(near) ? near : null;
  try {
    return createRequire(from).resolve(path);
  } catch {
    return isFile(near) ? near : null;
  }
}

/** A few files that import each other can ask for millions of reads. */
const MAX_IMPORTS = 1000;

const ADDRESS = /(\burl\(\s*|@import\s+(?=["']))(["']?)([^"'()\s]+)\2/gi;

/** Rewrites the addresses of files beside a stylesheet in `from`, for a stylesheet in `to`. */
function moveAddresses(css: string, from: string, to: string): string {
  if (from === to) return css;
  return css.replace(ADDRESS, (all, start: string, quote: string, address: string) => {
    const [, path = '', rest = ''] = /^([^?#]*)(.*)$/.exec(address) ?? [];
    // Only for a file that is there: a package, an alias or another site keeps its name.
    if (!path || /^(?:[a-z]+:|[\\/])/i.test(path) || !existsSync(resolve(from, path))) return all;
    const moved = relative(to, resolve(from, path)).replaceAll('\\', '/');
    return `${start}${quote}${moved.startsWith('.') ? '' : './'}${moved}${rest}${quote}`;
  });
}

/**
 * Writes imported stylesheets that use our rules (`@theme`, `@source`, `@components`...) into `css`,
 * the stylesheet at `file`. Any other import is left as it is, for the browser or the bundler.
 */
export function inlineImports(css: string, file: string): Inlined {
  return inline(css, file, new Set([file]), { left: MAX_IMPORTS, file });
}

function inline(css: string, file: string, seen: Set<string>, reads: { left: number; file: string }): Inlined {
  const out: Inlined = { css: '', sources: [], files: [] };
  let at = 0;
  for (const s of scan(css)) {
    if (s.block !== null || !/^@import\b/i.test(s.prelude)) continue;
    const params = s.prelude.slice(7).trim();
    // Only a bare path: one with a media query, `layer` or `supports()` keeps its meaning by staying.
    if (!/^(?:"[^"]*"|'[^']*'|url\([^)]*\))$/i.test(params)) continue;
    const { path } = parseImport(params);
    if (path === ENTRY || path === TAILWIND_COLORS) continue;
    const found = locate(path, file);
    if (!found || !isFile(found)) continue;
    let text = '';
    if (!seen.has(found)) {
      if (reads.left-- === 0) throw new Error(`${reads.file} imports more than ${MAX_IMPORTS} files`);
      const source = readFileSync(found, 'utf8');
      const inner = inline(source, found, new Set([...seen, found]), reads);
      if (!inner.files.length && !scan(source).some((x) => OURS.test(x.prelude))) continue;
      seen.add(found);
      text = inner.css;
      for (const x of scan(text).reverse()) {
        if (x.block !== null || !/^@source\b/i.test(x.prelude)) continue;
        const target = x.prelude
          .slice(7)
          .trim()
          .replace(/^(["'])(.*)\1$/, '$2');
        if (target) out.sources.push(resolve(dirname(found), target));
        text = text.slice(0, x.start) + text.slice(x.end);
      }
      text = moveAddresses(text, dirname(found), dirname(file));
      out.sources.push(...inner.sources);
      out.files.push(found, ...inner.files);
    }
    out.css += css.slice(at, s.start) + text;
    at = s.end;
  }
  out.css += css.slice(at);
  return out;
}
