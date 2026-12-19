import { type CompileCacheEntry, type CompileResult, compile } from './compile.js';

export interface EngineBuildOptions {
  minify?: boolean;
}

export interface Engine {
  /** Builds CSS for the given candidates, reusing per-candidate compiled rules on incremental builds. */
  build(candidates: Iterable<string>, options?: EngineBuildOptions): CompileResult;
  /** Number of cached candidate entries currently held by this engine. */
  readonly cacheSize: number;
  /** Clears internal caches. */
  reset(): void;
}

/**
 * Incremental compilation wrapper around `compile()`.
 * Caches both the previous candidate signature AND every individual candidate's compiled rule/warning,
 * so adding 1 new class only parses and compiles that 1 class.
 */
export function createEngine(css: string): Engine {
  let lastKey = '';
  let lastMinify = false;
  let lastResult: CompileResult | null = null;
  const candidateCache = new Map<string, CompileCacheEntry>();

  return {
    get cacheSize(): number {
      return candidateCache.size;
    },
    build(candidates: Iterable<string>, options: EngineBuildOptions = {}): CompileResult {
      const minify = options.minify ?? false;
      const list = [...new Set(candidates)].sort();
      const key = list.join('\0');
      if (lastResult && minify === lastMinify && key === lastKey) {
        return lastResult;
      }
      const result = compile(css, { candidates: list, minify, cache: candidateCache });
      lastKey = key;
      lastMinify = minify;
      lastResult = result;
      return result;
    },
    reset(): void {
      lastKey = '';
      lastMinify = false;
      lastResult = null;
      candidateCache.clear();
    },
  };
}
