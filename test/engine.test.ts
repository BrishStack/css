import { describe, expect, it } from 'vitest';
import { compile } from '../src/compile.js';
import { createEngine } from '../src/engine.js';

const input = '@import "@brishstack/css";\n@theme { --color-brand: #0a6; }';

describe('createEngine()', () => {
  it('matches compile() output byte-for-byte', () => {
    const engine = createEngine(input);
    const list = ['flex', 'p-4', 'bg-brand', 'md:text-lg'];
    const a = engine.build(list);
    const b = compile(input, { candidates: list });
    expect(a).toEqual(b);
  });

  it('reuses cached result when candidate set is unchanged', () => {
    const engine = createEngine(input);
    const first = engine.build(['flex', 'p-4']);
    const second = engine.build(['p-4', 'flex', 'p-4']);
    expect(second).toBe(first);
  });

  it('recompiles when candidates or minify change, and resets cleanly', () => {
    const engine = createEngine(input);
    const first = engine.build(['p-4']);
    const added = engine.build(['p-4', 'm-2']);
    expect(added).not.toBe(first);
    expect(added.css).toContain('.m-2');

    const min = engine.build(['p-4', 'm-2'], { minify: true });
    expect(min.css.length).toBeLessThan(added.css.length);

    engine.reset();
    const afterReset = engine.build(['p-4', 'm-2'], { minify: true });
    expect(afterReset).not.toBe(min);
    expect(afterReset.css).toBe(min.css);
  });
});
