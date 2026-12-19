import { describe, expect, it } from 'vitest';
import { brishstackCss } from '../src/vite.js';

describe('brishstackCss() Vite plugin', () => {
  it('collects classes from transformed modules and compiles @brishstack/css stylesheets', () => {
    const plugin = brishstackCss();
    expect(plugin.name).toBe('@brishstack/css');
    plugin.configResolved?.({ command: 'serve', mode: 'development' });

    expect(plugin.transform('<div class="flex p-4 bg-blue-500"></div>', '/app/src/App.tsx')).toBeNull();
    expect(plugin.transform('should skip', '/app/node_modules/foo/index.js')).toBeNull();
    expect(plugin.transform('should skip', '/app/logo.png')).toBeNull();
    expect(plugin.transform('.plain { color: red; }', '/app/src/plain.css')).toBeNull();

    const res = plugin.transform('@import "@brishstack/css";', '/app/src/style.css');
    expect(res).not.toBeNull();
    expect(res?.code).toContain('.flex');
    expect(res?.code).toContain('.p-4');
    expect(res?.code).toContain('.bg-blue-500');
    expect(res?.map).toBeNull();
  });

  it('minifies in production builds and supports explicit candidates', () => {
    const plugin = brishstackCss({ candidates: ['btn'] });
    plugin.configResolved?.({ command: 'build', mode: 'production' });
    const res = plugin.transform('@import "@brishstack/css";', '/app/src/app.css');
    expect(res?.code).toContain('.btn{');
    expect(res?.code).not.toContain('\n  ');
  });
});
