import { describe, expect, it } from 'vitest';
import { isUrlAllowed } from '../src/runtime.js';

describe('isUrlAllowed()', () => {
  it('allows candidates without url()', () => {
    expect(isUrlAllowed('flex')).toBe(true);
    expect(isUrlAllowed('bg-[#ff0000]')).toBe(true);
    expect(isUrlAllowed('p-4')).toBe(true);
  });

  it('blocks url() by default when no allow-list is provided', () => {
    expect(isUrlAllowed('bg-[url(https://evil.example/a.png)]')).toBe(false);
    expect(isUrlAllowed('bg-[URL("https://evil.example/a.png")]')).toBe(false);
    expect(isUrlAllowed("bg-[url('/local.png')]")).toBe(false);
  });

  it('allows only matching prefixes or predicate matches when configured', () => {
    const allowed = ['https://cdn.example.com/', '/assets/'];
    expect(isUrlAllowed('bg-[url(https://cdn.example.com/a.png)]', allowed)).toBe(true);
    expect(isUrlAllowed("bg-[url('/assets/hero.webp')]", allowed)).toBe(true);
    expect(isUrlAllowed('bg-[url(https://evil.example/a.png)]', allowed)).toBe(false);

    const fn = (u: string) => u.startsWith('https://safe.test/');
    expect(isUrlAllowed('bg-[url("https://safe.test/img.png")]', fn)).toBe(true);
    expect(isUrlAllowed('bg-[url("https://other.test/img.png")]', fn)).toBe(false);
  });

  it('always rejects javascript: and vbscript: URLs and empty/malformed url()', () => {
    const allowAll = () => true;
    expect(isUrlAllowed('bg-[url(javascript:alert(1))]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url(vbscript:msgbox(1))]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url()]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url(]', allowAll)).toBe(false);
  });
});
