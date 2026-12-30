import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { readConfig } from './config.js';
import { createEngine } from './engine.js';
import { collectFiles, inlineImports } from './files.js';
import { scanText } from './scan.js';
import { createTypos } from './typos.js';

export interface VitePluginOptions {
  /** Minify emitted CSS (defaults to `true` when Vite runs in production build mode). */
  minify?: boolean;
  /** Additional static candidates to always include. */
  candidates?: Iterable<string>;
}

export interface HotUpdateContext {
  file: string;
  read: () => string | Promise<string>;
  modules: unknown[];
  server: {
    moduleGraph: {
      getModuleById(id: string): unknown;
      invalidateModule(mod: unknown): void;
    };
  };
}

export interface MinimalVitePlugin {
  name: string;
  enforce?: 'pre' | 'post';
  config?(user: { server?: { port?: number } }): { server: { port: number } } | undefined;
  configResolved?(config: { command: string; mode: string; root?: string }): void;
  transform(code: string, id: string): { code: string; map: null } | null;
  handleHotUpdate?(ctx: HotUpdateContext): Promise<unknown[] | undefined>;
}

const SKIP_EXT = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm|mp3|wav|pdf|zip)(?:\?|$)/i;
const CSS_EXT = /\.css(?:\?|$)/i;

/**
 * Vite and Rollup plugin for `@brishstack/css`.
 * Compiles stylesheets containing `@import "@brishstack/css"` via `createEngine()`. The classes come
 * from the project's files (or the stylesheet's `@source` paths), read before the first build because
 * a bundler may reach the stylesheet before the modules that use it, and from each module it
 * transforms, so an edit adds and drops classes. Those CSS modules are invalidated during dev HMR.
 */
export function brishstackCss(options: VitePluginOptions = {}): MinimalVitePlugin {
  const staticCandidates = [...(options.candidates ?? [])];
  const fileCandidates = new Map<string, Set<string>>();
  const engines = new Map<string, { code: string; engine: ReturnType<typeof createEngine> }>();
  const scanned = new Set<string>();
  const typos = createTypos();
  let minify = options.minify ?? false;
  let root: string | undefined;

  const readFile = (file: string, text: string): void => {
    fileCandidates.set(file, scanText(text));
    typos.read(file, text);
  };
  const scanFolder = (folder: string): void => {
    if (scanned.has(folder)) return;
    scanned.add(folder);
    for (const file of collectFiles(folder)) if (!fileCandidates.has(file)) readFile(file, readFileSync(file, 'utf8'));
  };

  const allCandidates = (): Set<string> => {
    const out = new Set<string>(staticCandidates);
    for (const set of fileCandidates.values()) {
      for (const c of set) out.add(c);
    }
    return out;
  };

  return {
    name: '@brishstack/css',
    enforce: 'pre',
    config(user) {
      // A default only: a port the user chose (in the config or with --port) wins.
      return user.server?.port === undefined ? { server: { port: 2747 } } : undefined;
    },
    configResolved(config) {
      root = config.root;
      if (options.minify === undefined) {
        minify = config.command === 'build' || config.mode === 'production';
      }
    },
    transform(code: string, id: string) {
      if (SKIP_EXT.test(id) || id.includes('node_modules')) return null;

      if (CSS_EXT.test(id)) {
        const file = id.replace(/\?.*$/, '');
        const { css: source, sources, files } = inlineImports(code, file);
        const cfg = readConfig(source);
        if (!cfg.imported) return null;
        const own = cfg.sources.map((s) => resolve(dirname(file), s));
        for (const folder of [...(own.length > 0 || !root ? own : [root]), ...sources]) scanFolder(folder);
        // Editing an imported theme compiles this stylesheet again.
        const bundler = this as { addWatchFile?(path: string): void; warn?(message: string): void };
        for (const f of files) bundler.addWatchFile?.(f);
        // Compiled again when the stylesheet itself was edited: its @theme and @utility blocks are part of the engine.
        let entry = engines.get(id);
        if (!entry || entry.code !== source) {
          entry = { code: source, engine: createEngine(source) };
          engines.set(id, entry);
        }
        const { css, warnings } = entry.engine.build(allCandidates(), { minify });
        for (const message of typos.tell(warnings, source, scanned)) bundler.warn?.(message);
        return { code: css, map: null };
      }

      readFile(id, code);
      return null;
    },
    async handleHotUpdate(ctx) {
      if (SKIP_EXT.test(ctx.file) || CSS_EXT.test(ctx.file) || ctx.file.includes('node_modules')) return undefined;
      const content = await ctx.read();
      readFile(ctx.file, content);
      const extra: unknown[] = [];
      for (const cssId of engines.keys()) {
        const mod = ctx.server.moduleGraph.getModuleById(cssId);
        if (mod) {
          ctx.server.moduleGraph.invalidateModule(mod);
          extra.push(mod);
        }
      }
      return extra.length > 0 ? [...ctx.modules, ...extra] : undefined;
    },
  };
}
