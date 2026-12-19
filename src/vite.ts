import { readConfig } from './config.js';
import { createEngine } from './engine.js';
import { scanText } from './scan.js';

export interface VitePluginOptions {
  /** Minify emitted CSS (defaults to `true` when Vite runs in production build mode). */
  minify?: boolean;
  /** Additional static candidates to always include. */
  candidates?: Iterable<string>;
}

export interface MinimalVitePlugin {
  name: string;
  enforce?: 'pre' | 'post';
  configResolved?(config: { command: string; mode: string }): void;
  transform(code: string, id: string): { code: string; map: null } | null;
}

const SKIP_EXT = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm|mp3|wav|pdf|zip)(?:\?|$)/i;
const CSS_EXT = /\.css(?:\?|$)/i;

/**
 * Vite and Rollup plugin for `@brishstack/css`.
 * Collects candidate class names from transformed modules (no file scanning required) and compiles
 * stylesheets containing `@import "@brishstack/css"`.
 */
export function brishstackCss(options: VitePluginOptions = {}): MinimalVitePlugin {
  const candidates = new Set<string>(options.candidates ?? []);
  const engines = new Map<string, ReturnType<typeof createEngine>>();
  let minify = options.minify ?? false;

  return {
    name: '@brishstack/css',
    enforce: 'pre',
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
        const { css } = engine.build(candidates, { minify });
        return { code: css, map: null };
      }

      scanText(code, candidates);
      return null;
    },
  };
}
