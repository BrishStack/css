import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runCli } from '../src/cli.js';

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop() as string, { recursive: true, force: true });
});

describe('bscss CLI', () => {
  it('prints help and handles unknown commands', () => {
    expect(runCli(['--help']).exitCode).toBe(0);
    expect(runCli([]).stdout).toContain('Usage:');
    expect(runCli(['bogus']).exitCode).toBe(1);
    expect(runCli(['build']).exitCode).toBe(1);
    expect(runCli(['build', 'missing.css']).exitCode).toBe(1);
  });

  it('lists utilities and components', () => {
    const all = runCli(['list']);
    expect(all.exitCode).toBe(0);
    expect(all.stdout).toContain('flex');
    expect(all.stdout).toContain('btn');

    const comps = runCli(['list', '--components']);
    expect(comps.exitCode).toBe(0);
    expect(comps.stdout).toContain('btn');
    expect(comps.stdout).toContain('card');
  });

  it('builds CSS from scanned source files to stdout and to an output file', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bscss-'));
    dirs.push(dir);
    writeFileSync(join(dir, 'input.css'), '@import "@brishstack/css";\n@source ".";\n');
    mkdirSync(join(dir, 'sub'), { recursive: true });
    mkdirSync(join(dir, 'node_modules'), { recursive: true });
    writeFileSync(join(dir, 'index.html'), '<button class="btn px-4 flex">Hi</button>');
    writeFileSync(join(dir, 'sub/card.tsx'), '<div class="card p-6"></div>');
    writeFileSync(join(dir, 'node_modules/ignore.js'), '<div class="bg-lotus-500"></div>');

    const stdoutRes = runCli(['build', 'input.css'], dir);
    expect(stdoutRes.exitCode).toBe(0);
    expect(stdoutRes.stdout).toContain('.btn');
    expect(stdoutRes.stdout).toContain('.px-4');
    expect(stdoutRes.stdout).toContain('.flex');
    expect(stdoutRes.stdout).toContain('.card');
    expect(stdoutRes.stdout).not.toContain('.bg-lotus-500');

    const fileRes = runCli(['build', 'input.css', '-o', 'out/styles.css', '--minify', '--content', 'index.html'], dir);
    expect(fileRes.exitCode).toBe(0);
    expect(fileRes.stdout).toBe('');
    const written = readFileSync(join(dir, 'out/styles.css'), 'utf8');
    expect(written).toContain('.btn{');
    expect(written).toContain('.px-4{');

    const missingContent = runCli(['build', 'input.css', '--content', 'nope.html'], dir);
    expect(missingContent.exitCode).toBe(0);
  });

  it('prints config warnings to stderr on invalid @components rules', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bscss-cli-warn-'));
    dirs.push(dir);
    writeFileSync(
      join(dir, 'input.css'),
      '@import "@brishstack/css";\n@components {\n  .a, .b { color: red; }\n  .card:hover { color: blue; }\n}\n',
    );
    writeFileSync(join(dir, 'index.html'), '<div class="a card"></div>');

    const res = runCli(['build', 'input.css'], dir);
    expect(res.exitCode).toBe(0);
    expect(res.stderr).toContain('Warning: Invalid @components rule ".a, .b"');
    expect(res.stderr).toContain('Warning: Invalid @components rule ".card:hover"');
  });

  describe('--watch', () => {
    const start = (files: Record<string, string>, ...args: string[]) => {
      const dir = mkdtempSync(join(tmpdir(), 'bscss-watch-'));
      dirs.push(dir);
      for (const [name, text] of Object.entries(files)) {
        mkdirSync(join(dir, name, '..'), { recursive: true });
        writeFileSync(join(dir, name), text);
      }
      const { close, exitCode } = runCli(['build', 'src/app.css', '-o', 'out.css', '--watch', ...args], dir);
      expect(exitCode).toBe(0);
      stops.push(close as () => void);
      return { dir, out: () => readFileSync(join(dir, 'out.css'), 'utf8') };
    };
    const stops: (() => void)[] = [];
    afterEach(() => {
      for (const stop of stops.splice(0)) stop();
    });
    const APP = '@import "@brishstack/css";\n';
    const soon = { timeout: 5000, interval: 30 };

    it('writes only when something has changed', async () => {
      const { dir, out } = start({ 'src/app.css': APP, 'page.html': '<p class="p-3">' });
      await new Promise((done) => setTimeout(done, 300));
      const { mtimeMs } = statSync(join(dir, 'out.css'));
      await new Promise((done) => setTimeout(done, 700));
      expect(statSync(join(dir, 'out.css')).mtimeMs).toBe(mtimeMs);
      writeFileSync(join(dir, 'page.html'), '<p class="p-7">');
      await vi.waitFor(() => expect(out()).toContain('.p-7'), soon);
      expect(out()).not.toContain('.p-3');
    });

    it('sees changes in the stylesheet, in what it imports, and in folders that it names later', async () => {
      const files = {
        'src/app.css': `${APP}@import "./theme.css";\n`,
        'src/theme.css': '@theme { --color-brand: #111111; }',
        'views/page.html': '<p class="bg-brand p-3">',
        'more/late.html': '<p class="p-9">',
      };
      const { dir, out } = start(files, '--content', 'views');
      expect(out()).toContain('#111111');
      writeFileSync(join(dir, 'src/theme.css'), '@theme { --color-brand: #222222; }');
      await vi.waitFor(() => expect(out()).toContain('#222222'), soon);
      // Many editors write a new file and put it in the place of the old one.
      writeFileSync(join(dir, 'src/new'), `${files['src/app.css']}@source "../more";\n`);
      renameSync(join(dir, 'src/new'), join(dir, 'src/app.css'));
      await vi.waitFor(() => expect(out()).toContain('.p-9'), soon);
      writeFileSync(join(dir, 'more/late.html'), '<p class="p-11">');
      await vi.waitFor(() => expect(out()).toContain('.p-11'), soon);
    }, 20_000);

    it('goes on when the stylesheet is gone for a moment', async () => {
      const said = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
      const { dir, out } = start({ 'src/app.css': APP, 'page.html': '<p class="p-3">' });
      rmSync(join(dir, 'src/app.css'));
      await vi.waitFor(() => expect(said).toHaveBeenCalledWith(expect.stringContaining('app.css')), soon);
      expect(out()).toContain('.p-3');
      writeFileSync(join(dir, 'src/app.css'), `${APP}.mine { color: red; }`);
      await vi.waitFor(() => expect(out()).toContain('.mine'), soon);
      said.mockRestore();
    });
  });
});

it('tells of a class with a wrong name, with its file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bs-cli-typo-'));
  writeFileSync(join(dir, 'app.css'), '@import "@brishstack/css";');
  writeFileSync(join(dir, 'page.html'), '<p class="flexx p-4">flexy</p>');
  const { stderr, exitCode } = runCli(['build', 'app.css'], dir);
  rmSync(dir, { recursive: true });
  expect(exitCode).toBe(0);
  expect(stderr).toBe('Warning: page.html: Unknown class "flexx" (did you mean "flex"?)\n');
});
