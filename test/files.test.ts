import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { runCli } from '../src/cli.js';
import { collectFiles, inlineImports } from '../src/files.js';
import { brishstackCss } from '../src/vite.js';

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop() as string, { recursive: true, force: true });
});

function project(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'bscss-files-'));
  dirs.push(dir);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

// A component library: its stylesheet holds a theme and points at its own compiled files.
const LIBRARY = {
  'node_modules/kit/package.json':
    '{"name":"kit","version":"1.0.0","exports":{"./theme.css":"./theme.css","./plain.css":"./plain.css"}}',
  'node_modules/kit/theme.css':
    '@import "./parts/more.css";\n@theme { --color-kit: #123456; }\n@source "./dist";\n@media print { .kit { color: red; } }',
  'node_modules/kit/parts/more.css': '@theme { --color-more: #abcdef; }\n@import "../theme.css";',
  'node_modules/kit/plain.css': '.plain { background: url(./a.png); }',
  'node_modules/kit/dist/button.js': 'export const c = "bg-kit text-more rounded-xl";',
  'node_modules/kit/other.js': 'const c = "underline";',
};
const INPUT = '@import "@brishstack/css";\n@import "kit/theme.css";\n';

const build = (dir: string, css: string) => {
  const plugin = brishstackCss();
  plugin.configResolved?.({ command: 'serve', mode: 'development', root: dir });
  return plugin.transform(css, join(dir, 'src/s.css'))?.code ?? '';
};
const compilers: [string, (files: Record<string, string>, css: string) => string][] = [
  [
    'bscss',
    (files, css) => {
      const dir = project({ ...files, 'src/s.css': css });
      const { exitCode, stdout } = runCli(['build', 'src/s.css'], dir);
      expect(exitCode).toBe(0);
      return stdout;
    },
  ],
  ['the Vite plugin', (files, css) => build(project(files), css)],
];

describe.each(compilers)('imported stylesheets with %s', (_, compile) => {
  it("reads a package's theme and the files its @source names, and still scans the app", () => {
    const css = compile({ ...LIBRARY, 'src/deep/a.js': '"grid"' }, INPUT);
    for (const has of [
      '--color-kit: #123456',
      '--color-more: #abcdef',
      '.bg-kit',
      '.text-more',
      '.rounded-xl',
      '.grid',
    ])
      expect(css).toContain(has);
    expect(css).toContain('@media print');
    expect(css).not.toContain('.underline');
    expect(css).not.toContain('@import');
    expect(css).not.toContain('@source');
  });

  it("lets the app's own @theme win over an imported one", () => {
    const css = compile(LIBRARY, `${INPUT}@theme { --color-kit: #00ff00; }`);
    expect(css).toContain('--color-kit: #00ff00');
    expect(css).not.toContain('#123456');
  });

  it('leaves imports that are not ours to the browser or the bundler', () => {
    const css = compile(
      LIBRARY,
      '@import "@brishstack/css";\n@import "kit/plain.css";\n@import "missing/x.css";\n@import url("https://example.com/a.css");\n@import "kit/theme.css" print;',
    );
    for (const text of ['"kit/plain.css"', '"missing/x.css"', 'https://example.com/a.css', '"kit/theme.css" print'])
      expect(css).toContain(text);
  });
});

describe.each(compilers)('addresses in imported stylesheets with %s', (_, compile) => {
  it('still lead to the same files from the stylesheet that imports them', () => {
    const css = compile(
      {
        'brand/theme.css': `@import "./code.css";
@import url(./print.css) print;
@import "deep/more.css";
@theme { --color-brand: #123456; }
@font-face { font-family: Kit; src: url("./kit.woff2?v=1#a") format("woff2"), url(kit.woff); }
.a { background: url(https://x.test/a.png); mask: url(#b); cursor: url(/c.png), url(./not-here.png); }`,
        'brand/code.css': '.code { color: red; }',
        'brand/print.css': '',
        'brand/kit.woff': '',
        'brand/kit.woff2': '',
        'brand/deep/more.css': "@theme { --color-more: #abcdef; }\n.d { background: url('../kit.woff'); }",
      },
      '@import "@brishstack/css";\n@import "../brand/theme.css";',
    ).replaceAll("'", '"');
    for (const has of [
      '@import "../brand/code.css"',
      '@import url(../brand/print.css) print',
      'url("../brand/kit.woff2?v=1#a")',
      'url(../brand/kit.woff)',
      '.d { background: url("../brand/kit.woff")',
      'url(https://x.test/a.png)',
      'url(#b)',
      'url(/c.png)',
      'url(./not-here.png)',
    ])
      expect(css).toContain(has);
  });
});

describe('kinds of files', () => {
  it.each(['astro', 'mdx', 'erb', 'twig', 'blade.php', 'html'])('reads .%s in a folder', (kind) => {
    const dir = project({ 'app.css': '@import "@brishstack/css";', [`views/page.${kind}`]: '<p class="p-7">' });
    expect(runCli(['build', 'app.css'], dir).stdout).toContain('.p-7');
  });
});

describe('the Vite plugin', () => {
  it('finds classes in files it has not loaded yet, whatever order modules arrive in', () => {
    const dir = project({ 'index.html': '<p class="p-2">', 'src/a.js': '"grid"', 'src/lazy/b.jsx': '"rounded-xl"' });
    const css = build(dir, '@import "@brishstack/css";');
    for (const c of ['.p-2', '.grid', '.rounded-xl']) expect(css).toContain(c);
  });

  it('drops a class once its file no longer has it', () => {
    const dir = project({ 'src/a.js': '"grid"' });
    const plugin = brishstackCss();
    plugin.configResolved?.({ command: 'serve', mode: 'development', root: dir });
    const css = () => plugin.transform('@import "@brishstack/css";', join(dir, 'src/s.css'))?.code;
    expect(css()).toContain('.grid');
    plugin.transform('"flex"', join(dir, 'src/a.js'));
    expect(css()).toContain('.flex');
    expect(css()).not.toContain('.grid');
  });

  it('scans only the @source paths when the stylesheet names some', () => {
    const dir = project({ 'src/a.js': '"grid"', 'other/b.js': '"flex"' });
    const css = build(dir, '@import "@brishstack/css";\n@source "../other";');
    expect(css).toContain('.flex');
    expect(css).not.toContain('.grid');
  });
});

describe('a folder that nobody should trust', () => {
  const at = mkdtempSync(join(tmpdir(), 'bs-hostile-'));
  const write = (name: string, text: string) => {
    writeFileSync(join(at, name), text);
    return join(at, name);
  };
  afterAll(() => {
    chmodSync(join(at, 'data'), 0o700);
    rmSync(at, { recursive: true, force: true });
  });

  it('reads only real files, and goes on past a folder that is closed', () => {
    const a = write('a.css', '.a { color: red; }');
    mkdirSync(join(at, 'data'), { mode: 0o000 });
    symlinkSync('/dev/null', join(at, 'device.css'));
    expect(collectFiles(at, new Set(['.css']))).toEqual([a]);
    const main = '@import "./device.css"; @import "/\\\\x.example/share/a.css"; .b { color: red; }';
    expect(inlineImports(main, join(at, 'main.css'))).toEqual({ css: main, sources: [], files: [] });
  });

  it('stops when a few files ask for millions of reads', () => {
    for (let i = 0; i < 20; i++)
      for (const side of ['l', 'r'])
        write(`${side}${i}.css`, `@import "./l${i + 1}.css"; @import "./r${i + 1}.css"; @theme { --x: 1; }`);
    expect(() => inlineImports('@import "./l0.css";', join(at, 'main.css'))).toThrow('imports more than 1000 files');
  });
});
