// Reading files for the CLI and the Vite plugin. The engine itself never touches the disk.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, relative, resolve } from 'node:path';
import { ENTRY, parseImport, scan, TAILWIND_COLORS } from './config.js';

const SCAN_EXTS = new Set(
  '.html .htm .js .jsx .ts .tsx .mjs .cjs .php .vue .svelte .md .mdx .astro .erb .twig'.split(' '),
);

/** Every file under `target` that may hold class names. A folder named by the caller is always read. */
export function collectFiles(target: string, extensions = SCAN_EXTS, out: string[] = []): string[] {
  if (!existsSync(target)) return out;
  const st = statSync(target);
  if (st.isFile()) {
    out.push(target);
    return out;
  }
  if (!st.isDirectory()) return out;
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    const full = resolve(target, entry.name);
    if (entry.isDirectory()) collectFiles(full, extensions, out);
    else if (extensions.has(extname(entry.name))) out.push(full);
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
  if (/^(?:[a-z]+:|\/\/)/i.test(path)) return null;
  const near = resolve(dirname(from), path);
  if (/^\.{0,2}\//.test(path)) return existsSync(near) ? near : null;
  try {
    return createRequire(from).resolve(path);
  } catch {
    return existsSync(near) ? near : null;
  }
}

const ADDRESS = /(\burl\(\s*|@import\s+(?=["']))(["']?)([^"'()\s]+)\2/gi;

/** Rewrites the addresses of files beside a stylesheet in `from`, for a stylesheet in `to`. */
function moveAddresses(css: string, from: string, to: string): string {
  if (from === to) return css;
  return css.replace(ADDRESS, (all, start: string, quote: string, address: string) => {
    const [, path = '', rest = ''] = /^([^?#]*)(.*)$/.exec(address) ?? [];
    // Only for a file that is there: a package, an alias or another site keeps its name.
    if (!path || /^(?:[a-z]+:|\/)/i.test(path) || !existsSync(resolve(from, path))) return all;
    const moved = relative(to, resolve(from, path)).replaceAll('\\', '/');
    return `${start}${quote}${moved.startsWith('.') ? '' : './'}${moved}${rest}${quote}`;
  });
}

/**
 * Writes imported stylesheets that use our rules (`@theme`, `@source`, `@components`...) into `css`,
 * the stylesheet at `file`. Any other import is left as it is, for the browser or the bundler.
 */
export function inlineImports(css: string, file: string, seen: Set<string> = new Set([file])): Inlined {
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
    if (!found) continue;
    let text = '';
    if (!seen.has(found)) {
      const source = readFileSync(found, 'utf8');
      const inner = inlineImports(source, found, new Set([...seen, found]));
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
