#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, realpathSync, watch, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentNames } from './components.js';
import { readConfig } from './config.js';
import { createEngine } from './engine.js';
import { collectFiles, inlineImports } from './files.js';
import { scanText } from './scan.js';
import { createRegistry } from './utilities/index.js';

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

/** Runs the `bscss` CLI programmatically (used by bin entrypoint and unit tests). */
export function runCli(argv: string[], cwd = process.cwd()): CliResult {
  const [cmd, ...args] = argv;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    return {
      exitCode: 0,
      stdout:
        'Usage:\n' +
        '  bscss build <input.css> [-o <out.css>] [--minify] [--watch] [--content <path>]\n' +
        '  bscss list [--components]\n',
      stderr: '',
    };
  }

  if (cmd === 'list') {
    const onlyComponents = args.includes('--components');
    const items = onlyComponents ? componentNames() : [...createRegistry().list(), ...componentNames()];
    return { exitCode: 0, stdout: `${items.join('\n')}\n`, stderr: '' };
  }

  if (cmd === 'build') {
    let inputPath = '';
    let outPath = '';
    let minify = false;
    let shouldWatch = false;
    const contentDirs: string[] = [];

    for (let i = 0; i < args.length; i++) {
      const a = args[i] as string;
      if (a === '-o' || a === '--output') outPath = args[++i] ?? '';
      else if (a === '--minify' || a === '-m') minify = true;
      else if (a === '--watch' || a === '-w') shouldWatch = true;
      else if (a === '--content' || a === '-c') contentDirs.push(args[++i] ?? '');
      else if (!a.startsWith('-') && !inputPath) inputPath = a;
    }

    if (!inputPath) {
      return { exitCode: 1, stdout: '', stderr: 'Error: missing input CSS file.\n' };
    }

    const fullInput = resolve(cwd, inputPath);
    if (!existsSync(fullInput)) {
      return { exitCode: 1, stdout: '', stderr: `Error: file not found: ${fullInput}\n` };
    }

    const written = readFileSync(fullInput, 'utf8');
    const { css: inputCss, sources } = inlineImports(written, fullInput);
    const cfg = readConfig(inputCss);
    const roots = [
      ...contentDirs.map((d) => resolve(cwd, d)),
      ...cfg.sources.map((s) => resolve(dirname(fullInput), s)),
    ];
    const defaultRoot = fullInput.startsWith(resolve(cwd)) ? resolve(cwd) : dirname(fullInput);
    // An imported library's @source adds its files; only the app's own replaces the default.
    const scanRoots = [...(roots.length > 0 ? roots : [defaultRoot]), ...sources];
    const engine = createEngine(inputCss);

    const buildOnce = (): string => {
      const candidates = new Set<string>();
      for (const r of scanRoots) {
        for (const f of collectFiles(r)) {
          if (f === fullInput) continue;
          scanText(readFileSync(f, 'utf8'), candidates);
        }
      }
      const result = engine.build(candidates, { minify });
      if (outPath) {
        const fullOut = resolve(cwd, outPath);
        mkdirSync(dirname(fullOut), { recursive: true });
        writeFileSync(fullOut, result.css);
        return '';
      }
      return result.css;
    };

    const output = buildOnce();
    /* v8 ignore start */
    if (shouldWatch) {
      for (const r of scanRoots) {
        if (existsSync(r)) {
          watch(r, { recursive: true }, () => {
            buildOnce();
          });
        }
      }
    }
    /* v8 ignore stop */
    const warnings = cfg.warnings.map((w) => `Warning: ${w}\n`).join('');
    return { exitCode: 0, stdout: output, stderr: warnings };
  }

  return { exitCode: 1, stdout: '', stderr: `Error: unknown command "${cmd}".\n` };
}

/* v8 ignore start */
// npm runs the command through a link named `bscss`, so compare the file it leads to, not its name.
const script = process.argv[1];
const isDirect =
  script !== undefined && existsSync(script) && realpathSync(script) === realpathSync(fileURLToPath(import.meta.url));
if (isDirect) {
  const res = runCli(process.argv.slice(2));
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  if (res.exitCode !== 0) process.exit(res.exitCode);
}
/* v8 ignore stop */
