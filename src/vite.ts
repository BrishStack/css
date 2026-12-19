import { readConfig } from './config.js';
import { createEngine } from './engine.js';
import { scanText } from './scan.js';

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
  config?(): { server: { port: number } };
  configResolved?(config: { command: string; mode: string }): void;
  transform(code: string, id: string): { code: string; map: null } | null;
  handleHotUpdate?(ctx: HotUpdateContext): Promise<unknown[] | undefined>;
}

const SKIP_EXT = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm|mp3|wav|pdf|zip)(?:\?|$)/i;
const CSS_EXT = /\.css(?:\?|$)/i;

/**
 * Vite and Rollup plugin for `@brishstack/css`.
 * Tracks candidates per transformed module (so removed classes are dropped on rebuild), compiles
 * stylesheets containing `@import "@brishstack/css"` via `createEngine()`, and invalidates those
 * CSS modules during dev HMR.
 */
export function brishstackCss(options: VitePluginOptions = {}): MinimalVitePlugin {
  const staticCandidates = [...(options.candidates ?? [])];
  const fileCandidates = new Map<string, Set<string>>();
  const engines = new Map<string, ReturnType<typeof createEngine>>();
  let minify = options.minify ?? false;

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
    config() {
      return { server: { port: 2747 } };
    },
    configResolved(config) {
      if (options.minify === undefined) {
        minify = config.command === 'build' || config.mode === 'production';
      }
    },
    transform(code: string, id: string) {
      if (SKIP_EXT.test(id) || id.includes('node_modules')) return null;

      if (CSS_EXT.test(id)) {
        const cfg = readConfig(code);
        if (!cfg.imported) return null;
        let engine = engines.get(id);
        if (!engine) {
          engine = createEngine(code);
          engines.set(id, engine);
        }
        const { css } = engine.build(allCandidates(), { minify });
        return { code: css, map: null };
      }

      fileCandidates.set(id, scanText(code));
      return null;
    },
    async handleHotUpdate(ctx) {
      if (SKIP_EXT.test(ctx.file) || CSS_EXT.test(ctx.file) || ctx.file.includes('node_modules')) return undefined;
      const content = await ctx.read();
      fileCandidates.set(ctx.file, scanText(content));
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
