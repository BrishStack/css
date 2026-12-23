import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { type ColorToken, generateTokensDts, type ThemeToken, tokenNames, tokenVar, variants } from '../src/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('typed tokens', () => {
  it('lists sorted default theme tokens and merges @theme overrides', () => {
    const names = tokenNames();
    expect(names).toContain('--spacing');
    expect(names).toContain('--color-cobalt-500');
    expect(names).toContain('--radius-md');
    expect(names).toEqual([...names].sort());

    const extended = tokenNames('@import "@brishstack/css";\n@theme { --color-brand: #0a6; }');
    expect(extended).toContain('--color-brand');
    expect(extended.length).toBe(names.length + 1);
  });

  it('generates TypeScript declarations covering all namespaces', () => {
    const dts = generateTokensDts('@import "@brishstack/css";\n@theme { --color-brand: #0a6; }');
    expect(dts).toContain('export type ThemeToken =');
    expect(dts).toContain('export type ColorToken =');
    expect(dts).toContain('export type RadiusToken =');
    expect(dts).toContain('export type ShadowToken =');
    expect(dts).toContain('export type BreakpointToken =');
    expect(dts).toContain("| '--color-brand'");
    expect(dts).toContain("| '--spacing'");
    // biome-ignore lint/suspicious/noTemplateCurlyInString: checks emitted TypeScript template literal type
    expect(dts).toContain('export type TokenRef = `var(${ThemeToken})`;');
  });

  it('keeps src/theme/tokens.d.ts in sync with defaultTheme', () => {
    const onDisk = readFileSync(resolve(root, 'src/theme/tokens.d.ts'), 'utf8');
    expect(onDisk).toBe(generateTokensDts());
  });

  it('returns typed CSS var() references from tokenVar()', () => {
    const ref = tokenVar('--color-cobalt-500');
    expect(ref).toBe('var(--color-cobalt-500)');
    expectTypeOf(ref).toEqualTypeOf<'var(--color-cobalt-500)'>();
    expectTypeOf<'--color-cobalt-500'>().toExtend<ColorToken>();
    expectTypeOf<'--spacing'>().toExtend<ThemeToken>();
  });

  it('type-checks variants() props and preserves inference', () => {
    const badge = variants({
      base: 'badge',
      variants: {
        tone: { primary: 'badge-primary', danger: 'badge-danger' },
      },
      defaultVariants: { tone: 'primary' },
    });
    expect(badge()).toBe('badge badge-primary');
    expect(badge({ tone: 'danger', class: 'px-4' })).toBe('badge badge-danger px-4');
    expectTypeOf(badge).parameter(0).toMatchTypeOf<{ tone?: 'primary' | 'danger' | null | undefined } | undefined>();
  });
});
