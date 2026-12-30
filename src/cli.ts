#!/usr/bin/env node
import {
  existsSync,
  type FSWatcher,
  mkdirSync,
  readFileSync,
  realpathSync,
  statSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentNames } from './components.js';
import { readConfig } from './config.js';
import { createEngine, type Engine } from './engine.js';
import { collectFiles, inlineImports } from './files.js';
import { scanText } from './scan.js';
import { createTypos } from './typos.js';
import { createRegistry } from './utilities/index.js';

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  /** With `--watch`: stops watching. */
  close?: (() => void) | undefined;
}

interface Watched {
  warnings: string;
  /** Folders and files with classes. */
  scanRoots: string[];
  stylesheets: string[];
}

/** Builds again after each change, also in places that a changed stylesheet names for the first time. */
function watchBuild(first: Watched, build: () => Watched): () => void {
  const watchers = new Map<string, FSWatcher>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // One save is several events, and the file can be empty or gone between them.
  const soon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        const next = build();
        if (next.warnings) process.stderr.write(next.warnings);
        follow(next);
      } catch (error) {
        process.stderr.write(`Error: ${(error as Error).message}\n`);
      }
    }, 30);
  };
  let late: ReturnType<typeof setTimeout> | undefined;
  const add = (key: string, watcher: () => FSWatcher) => {
    if (watchers.has(key)) return;
    watchers.set(key, watcher().on('error', soon));
    // macOS starts to watch a little later, and says nothing about a change before that: look once more.
    clearTimeout(late);
    late = setTimeout(soon, 1000);
  };
  const follow = ({ scanRoots, stylesheets }: Watched) => {
    const files = [...stylesheets];
    for (const r of scanRoots) {
      if (!existsSync(r)) continue;
      if (statSync(r).isDirectory()) add(r, () => watch(r, { recursive: true }, soon));
      else files.push(r);
    }
    // By its folder: an editor may put a new file in the place of the old one.
    for (const file of files)
      add(`file ${file}`, () =>
        watch(dirname(file), (_, name) => (name === null || name === basename(file)) && soon()),
      );
  };
  follow(first);
  return () => {
    clearTimeout(timer);
    clearTimeout(late);
    for (const watcher of watchers.values()) watcher.close();
  };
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

    const defaultRoot = fullInput.startsWith(resolve(cwd)) ? resolve(cwd) : dirname(fullInput);
    const fullOut = outPath && resolve(cwd, outPath);
    let engine: Engine | undefined;
    let engineCss = '';
    let last: string | undefined;
    const typos = createTypos();

    /** Reads the stylesheet and the files with classes, and writes the output when it is another one than before. */
    const build = () => {
      const { css, sources, files } = inlineImports(readFileSync(fullInput, 'utf8'), fullInput);
      const cfg = readConfig(css);
      const roots = [
        ...contentDirs.map((d) => resolve(cwd, d)),
        ...cfg.sources.map((s) => resolve(dirname(fullInput), s)),
      ];
      // An imported library's @source adds its files; only the app's own replaces the default.
      const scanRoots = [...(roots.length > 0 ? roots : [defaultRoot]), ...sources];
      const isNew = !engine || css !== engineCss;
      if (!engine || isNew) engine = createEngine(css);
      engineCss = css;
      const candidates = new Set<string>();
      for (const r of scanRoots) {
        for (const f of collectFiles(r)) {
          if (f === fullInput) continue;
          const text = readFileSync(f, 'utf8');
          scanText(text, candidates);
          typos.read(relative(cwd, f), text);
        }
      }
      const result = engine.build(candidates, { minify });
      if (fullOut && result.css !== last) {
        mkdirSync(dirname(fullOut), { recursive: true });
        writeFileSync(fullOut, result.css);
      }
      last = result.css;
      const told = [...(isNew ? cfg.warnings : []), ...typos.tell(result.warnings, css, scanRoots)];
      const warnings = told.map((w) => `Warning: ${w}\n`).join('');
      return { css: result.css, warnings, scanRoots, stylesheets: [fullInput, ...files] };
    };

    const first = build();
    const close = shouldWatch ? watchBuild(first, build) : undefined;
    return { exitCode: 0, stdout: fullOut ? '' : first.css, stderr: first.warnings, close };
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
