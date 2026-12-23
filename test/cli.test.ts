import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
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
});
