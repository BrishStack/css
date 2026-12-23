import { afterEach, describe, expect, it, vi } from 'vitest';
import { isUrlAllowed, startRuntime } from '../src/runtime.js';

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

  it('treats image-set(), src(), cross-fade() and image() strings as URLs too', () => {
    for (const c of [
      'bg-[image-set("https://evil.example/a.png"_1x)]',
      "bg-[image-set('https://evil.example/a.png'_1x)]",
      'bg-[-webkit-image-set("https://evil.example/a.png"_1x)]',
      'bg-[src(https://evil.example/a.png)]',
      'bg-[cross-fade("https://evil.example/a.png",red)]',
      'bg-[image("https://evil.example/a.png")]',
    ]) {
      expect(isUrlAllowed(c), c).toBe(false);
    }
    const allowed = ['https://cdn.example.com/'];
    expect(isUrlAllowed('bg-[image-set("https://cdn.example.com/a.png"_1x)]', allowed)).toBe(true);
    expect(
      isUrlAllowed('bg-[image-set("https://cdn.example.com/a.png"_1x,"https://evil.example/b.png"_2x)]', allowed),
    ).toBe(false);
  });

  it('matches an allow-list entry on a boundary, so a longer host does not slip through', () => {
    const origin = ['https://cdn.example.com'];
    expect(isUrlAllowed('bg-[url(https://cdn.example.com/a.png)]', origin)).toBe(true);
    expect(isUrlAllowed('bg-[url(https://cdn.example.com)]', origin)).toBe(true);
    expect(isUrlAllowed('bg-[url(https://cdn.example.com.evil.net/a.png)]', origin)).toBe(false);
    expect(isUrlAllowed('bg-[url(https://cdn.example.com@evil.net/a.png)]', origin)).toBe(false);
  });

  it('always rejects javascript: and vbscript: URLs and empty/malformed url()', () => {
    const allowAll = () => true;
    expect(isUrlAllowed('bg-[url(javascript:alert(1))]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url(vbscript:msgbox(1))]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url()]', allowAll)).toBe(false);
    expect(isUrlAllowed('bg-[url(]', allowAll)).toBe(false);
  });
});

describe('startRuntime() in Node with DOM stubs', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('scans initial elements, batches mutations, enforces limits, and cleans up', async () => {
    const sheets: { css: string; replaceSync: (s: string) => void }[] = [];
    vi.stubGlobal(
      'CSSStyleSheet',
      class {
        css = '';
        replaceSync(s: string) {
          this.css = s;
          sheets.push(this);
        }
      },
    );

    let observerCb: ((records: unknown[]) => void) | null = null;
    const disconnected = vi.fn();
    vi.stubGlobal(
      'MutationObserver',
      class {
        constructor(cb: (records: unknown[]) => void) {
          observerCb = cb;
        }
        observe() {}
        disconnect = disconnected;
      },
    );

    class FakeElement {
      private cls: string;
      constructor(cls: string) {
        this.cls = cls;
      }
      getAttribute(name: string) {
        return name === 'class' ? this.cls : null;
      }
      querySelectorAll() {
        return [];
      }
    }
    vi.stubGlobal('Element', FakeElement);

    const root = {
      adoptedStyleSheets: [] as unknown[],
      documentElement: {} as Node,
      querySelectorAll: () => [new FakeElement('flex p-4 bg-[url(https://evil.test/x.png)]')],
    } as unknown as Document;

    const rt = startRuntime({ root, maxClasses: 4, maxClassLength: 40, initialClasses: ['m-8'] });
    expect(rt.classes.has('flex')).toBe(true);
    expect(rt.classes.has('p-4')).toBe(true);
    expect(rt.classes.has('bg-[url(https://evil.test/x.png)]')).toBe(false);
    expect(root.adoptedStyleSheets).toHaveLength(1);
    expect(sheets.at(-1)?.css).toContain('.flex{');

    // Warmed class is ignored; valid new class triggers microtask-batched flush.
    rt.update(['m-8', 'a'.repeat(60)]);
    expect(rt.classes.has('m-8')).toBe(false);

    (observerCb as ((records: unknown[]) => void) | null)?.([
      { type: 'attributes', target: new FakeElement('m-2') },
      { type: 'childList', addedNodes: [new FakeElement('m-4'), new FakeElement('gap-2')] },
    ]);
    await Promise.resolve();
    expect(rt.classes.has('m-2')).toBe(true);
    expect(rt.classes.has('m-4')).toBe(true);
    expect(rt.classes.has('gap-2')).toBe(false); // capped at maxClasses=4
    expect(sheets.at(-1)?.css).toContain('.m-4{');

    // Empty / duplicate mutation batch is a no-op.
    (observerCb as ((records: unknown[]) => void) | null)?.([
      { type: 'attributes', target: new FakeElement('') },
      { type: 'attributes', target: new FakeElement('m-2') },
    ]);
    await Promise.resolve();

    // Direct scan on an element node with observe: false.
    const rt2 = startRuntime({ root, observe: false });
    rt2.scan(new FakeElement('block') as unknown as ParentNode);
    expect(rt2.classes.has('block')).toBe(true);
    rt2.destroy();

    // Class-based dark mode via darkMode: 'class'.
    const rt3 = startRuntime({ root, observe: false, darkMode: 'class' });
    rt3.update(['dark:bg-black']);
    expect(sheets.at(-1)?.css).toContain(':where(.dark,.dark *)');
    rt3.destroy();

    rt.destroy();
    rt.destroy();
    expect(disconnected).toHaveBeenCalledTimes(1);
    expect(root.adoptedStyleSheets).toHaveLength(0);
  });
});
