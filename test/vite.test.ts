import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { brishstackCss } from '../src/vite.js';

describe('brishstackCss() Vite plugin', () => {
  it('collects classes from transformed modules and compiles @brishstack/css stylesheets', () => {
    const plugin = brishstackCss();
    expect(plugin.name).toBe('@brishstack/css');
    expect(plugin.config?.({})).toEqual({ server: { port: 2747 } });
    plugin.configResolved?.({ command: 'serve', mode: 'development' });

    expect(plugin.transform('<div class="flex p-4 bg-cobalt-500"></div>', '/app/src/App.tsx')).toBeNull();
    expect(plugin.transform('should skip', '/app/node_modules/foo/index.js')).toBeNull();
    expect(plugin.transform('should skip', '/app/logo.png')).toBeNull();
    expect(plugin.transform('.plain { color: red; }', '/app/src/plain.css')).toBeNull();

    const res = plugin.transform('@import "@brishstack/css";', '/app/src/style.css');
    expect(res).not.toBeNull();
    expect(res?.code).toContain('.flex');
    expect(res?.code).toContain('.p-4');
    expect(res?.code).toContain('.bg-cobalt-500');
    expect(res?.map).toBeNull();
  });

  it('keeps a dev server port the user has set', () => {
    const plugin = brishstackCss();
    expect(plugin.config?.({ server: { port: 5555 } })).toBeUndefined();
    expect(plugin.config?.({ server: {} })).toEqual({ server: { port: 2747 } });
  });

  it('compiles an edited stylesheet again, not the version it first saw', () => {
    const plugin = brishstackCss({ minify: true });
    plugin.transform('<p class="text-brand"></p>', '/app/src/App.tsx');
    const first = plugin.transform('@import "@brishstack/css";\n@theme { --color-brand: #ff0000; }', '/app/src/s.css');
    const second = plugin.transform('@import "@brishstack/css";\n@theme { --color-brand: #00ff00; }', '/app/src/s.css');
    expect(first?.code).toContain('#ff0000');
    expect(second?.code).toContain('#00ff00');
    expect(second?.code).not.toContain('#ff0000');
  });

  it('minifies in production builds and supports explicit candidates', () => {
    const plugin = brishstackCss({ candidates: ['btn'] });
    plugin.configResolved?.({ command: 'build', mode: 'production' });
    const res = plugin.transform('@import "@brishstack/css";', '/app/src/app.css');
    expect(res?.code).toContain('.btn{');
    expect(res?.code).not.toContain('\n  ');
  });

  it('tracks classes per module, drops removed classes, and invalidates CSS on handleHotUpdate', async () => {
    const plugin = brishstackCss();
    plugin.transform('<div class="p-4 m-2"></div>', '/app/src/Card.tsx');
    const first = plugin.transform('@import "@brishstack/css";', '/app/src/style.css');
    expect(first?.code).toContain('.p-4');
    expect(first?.code).toContain('.m-2');

    // Editing Card.tsx replaces its previous candidates (m-2 removed, gap-4 added).
    const invalidated: unknown[] = [];
    const cssMod = { id: '/app/src/style.css' };
    const updated = await plugin.handleHotUpdate?.({
      file: '/app/src/Card.tsx',
      read: () => '<div class="p-4 gap-4"></div>',
      modules: [{ id: '/app/src/Card.tsx' }],
      server: {
        moduleGraph: {
          getModuleById: (id) => (id === '/app/src/style.css' ? cssMod : undefined),
          invalidateModule: (mod) => invalidated.push(mod),
        },
      },
    });
    expect(invalidated).toEqual([cssMod]);
    expect(updated).toHaveLength(2);

    const second = plugin.transform('@import "@brishstack/css";', '/app/src/style.css');
    expect(second?.code).toContain('.p-4');
    expect(second?.code).toContain('.gap-4');
    expect(second?.code).not.toContain('.m-2');

    // Skips CSS, image, and node_modules files in handleHotUpdate.
    const noMod = await plugin.handleHotUpdate?.({
      file: '/app/src/style.css',
      read: () => '',
      modules: [],
      server: { moduleGraph: { getModuleById: () => undefined, invalidateModule: () => {} } },
    });
    expect(noMod).toBeUndefined();

    const missing = await plugin.handleHotUpdate?.({
      file: '/app/src/Other.tsx',
      read: () => '<div class="flex"></div>',
      modules: [],
      server: { moduleGraph: { getModuleById: () => undefined, invalidateModule: () => {} } },
    });
    expect(missing).toBeUndefined();
  });
});

describe('a class with a wrong name', () => {
  const build = (files: Record<string, string>, css = '') => {
    const root = mkdtempSync(join(tmpdir(), 'bs-typos-'));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
    const plugin = brishstackCss();
    plugin.configResolved?.({ command: 'build', mode: 'production', root });
    const warned: string[] = [];
    const run = () =>
      plugin.transform.call(
        { warn: (message: string) => warned.push(message.replace(`${root}/`, '')) } as never,
        `@import "@brishstack/css";${css}`,
        join(root, 'app.css'),
      );
    run();
    run();
    rmSync(root, { recursive: true });
    return warned;
  };

  it('is told once, with its file and the name that was meant', () => {
    expect(build({ 'a.tsx': '<p class="flexx p-4">' })).toEqual([
      'a.tsx: Unknown class "flexx" (did you mean "flex"?)',
    ]);
    expect(build({ 'a.tsx': '<p className="md:flexx">' })).toHaveLength(1);
  });

  it('is not told of words that are no classes, of classes of the app, and of guides', () => {
    expect(build({ 'a.tsx': 'const flexx = 1; // flexx', 'b.html': '<p class="hero-title js-menu">' })).toEqual([]);
    expect(build({ 'a.tsx': '<p class="flexx">' }, '.flexx { color: red }')).toEqual([]);
    expect(build({ 'a.tsx': '<p class="flexx">', 'own.css': '.flexx { color: red }' })).toEqual([]);
    expect(build({ 'a.vue': '<p class="flexx"></p><style>.flexx { color: red }</style>' })).toEqual([]);
    expect(build({ 'a.md': '<p class="flexx">' })).toEqual([]);
  });
});
