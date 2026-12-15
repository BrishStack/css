export interface CompileOptions {
  candidates?: Iterable<string>;
  minify?: boolean;
}

export interface CompileResult {
  css: string;
  classes: string[];
  warnings: string[];
}

// Placeholder: the engine arrives in later tasks.
export function compile(_css: string, _options?: CompileOptions): CompileResult {
  throw new Error('not implemented');
}
