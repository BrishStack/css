import { type CompileResult, compile } from './compile.js';

export interface EngineBuildOptions {
  minify?: boolean;
}

export interface Engine {
  /** Builds CSS for the given candidates, reusing cached results when the candidate set is unchanged. */
  build(candidates: Iterable<string>, options?: EngineBuildOptions): CompileResult;
  /** Clears internal caches. */
  reset(): void;
}

/**
 * Incremental compilation wrapper around `compile()`.
 * Caches the previous candidate signature and compiled result so unchanged rebuilds are O(n) comparisons
 * instead of full recompilation, while keeping output byte-identical to `compile()`.
 */
export function createEngine(css: string): Engine {
  let lastKey = '';
  let lastMinify = false;
  let lastResult: CompileResult | null = null;
  let currentCss = css;

  return {
    build(candidates: Iterable<string>, options: EngineBuildOptions = {}): CompileResult {
      const minify = options.minify ?? false;
      const list = [...new Set(candidates)].sort();
      const key = list.join('\0');
      if (lastResult && minify === lastMinify && key === lastKey) {
        return lastResult;
      }
      const result = compile(currentCss, { candidates: list, minify });
      lastKey = key;
      lastMinify = minify;
      lastResult = result;
      return result;
    },
    reset(): void {
      lastKey = '';
      lastMinify = false;
      lastResult = null;
      currentCss = css;
    },
  };
}
