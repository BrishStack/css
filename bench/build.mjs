// Build time and output size against Tailwind. Run after `npm run build`. Only size is gated.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';
import { compile as twCompile } from 'tailwindcss';
import { compile, createEngine } from '../dist/index.js';
import { defaultTheme } from '../dist/theme/defaults.js';
import { createRegistry } from '../dist/utilities/index.js';

const WARMUP = 3;
const RUNS = 15;
const PASSES = 5;
// Both palettes on both sides: the classes listed below name our colours.
const palette = [...defaultTheme].filter(([k]) => k.startsWith('--color-')).map(([k, v]) => `${k}: ${v};`);
const OURS = '@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";';
const TW = `@import "tailwindcss"; @theme { ${palette.join(' ')} }`;
const modules = fileURLToPath(new URL('../node_modules/', import.meta.url));
const twRoot = join(modules, 'tailwindcss');
const version = (pkg) => JSON.parse(readFileSync(join(modules, pkg, 'package.json'), 'utf8')).version;
const git = (...args) => {
  try {
    return execFileSync('git', args, { cwd: dirname(modules), encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
};
// Read before anything is written, so results.json itself never makes the tree look dirty.
const gitInfo = { gitSha: git('rev-parse', 'HEAD'), gitDirty: git('status', '--porcelain') !== '' };
const loadStylesheet = async (id, base) => {
  const path = id === 'tailwindcss' ? join(twRoot, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
};

// mulberry32: a seeded generator, so the nonsense words are the same on every run.
let seed = 0x5eed;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const word = () => {
  const n = 4 + Math.floor(rand() * 8);
  let w = '';
  for (let i = 0; i < n; i++) w += 'abcdefghijklmnopqrstuvwxyz-'[Math.floor(rand() * 27)];
  return w;
};

const small = createRegistry().list();
const large = ['', 'hover:', 'md:', 'dark:', 'md:hover:'].flatMap((v) => small.map((c) => v + c));
const nonsense = Array.from({ length: 5000 }, word);
const inputs = { small, large, 'unknown-heavy': [...large, ...nonsense] };

const stats = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return { median: s[s.length >> 1], min: s[0], max: s[s.length - 1] };
};
// setup (untimed) runs before every iteration; fn gets its result and the iteration number.
async function time(fn, setup = async () => undefined) {
  const ts = [];
  for (let i = 0; i < WARMUP + RUNS; i++) {
    const ctx = await setup();
    const t = performance.now();
    await fn(ctx, i);
    if (i >= WARMUP) ts.push(performance.now() - t);
  }
  return stats(ts);
}
const freshTailwind = () => twCompile(TW, { loadStylesheet, base: twRoot });
// Splits an output into buckets: every @property rule (any depth) goes to `properties`; each top-level
// @layer block to its name (without our bs. prefix, Tailwind's `@layer properties` fallback to
// `propertiesFallback`); anything else to `other`. Returns the esbuild-minified text per bucket.
async function layers(css) {
  const parts = {};
  const add = (name, text) => {
    parts[name] = `${parts[name] ?? ''}${text}\n`;
  };
  const rest = css.replace(/@property [^{]+\{[^}]*\}/g, (m) => {
    add('properties', m);
    return '';
  });
  const other = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === ';' && depth === 0) start = i + 1;
    else if (rest[i] === '{') depth++;
    else if (rest[i] === '}' && --depth === 0) {
      const block = rest.slice(start, i + 1).trim();
      start = i + 1;
      const name = /^@layer\s+(?:bs\.)?(\w+)\s*\{/.exec(block)?.[1];
      if (!name) other.push(block.split('\n')[0]);
      add(name === 'properties' ? 'propertiesFallback' : (name ?? 'other'), block);
    }
  }
  const out = {};
  for (const [name, text] of Object.entries(parts)) out[name] = await min(text);
  return { text: out, otherContents: other, propertyRules: (css.match(/@property /g) ?? []).length };
}
// The colour variables of a minified theme layer: how many, and their gzip as a `:root{}` block of their own.
const colours = (theme = '') => {
  const decls = theme.match(/--color-[\w-]+:[^;}]+/g) ?? [];
  const only = `:root{${decls.join(';')}}`;
  const rest = theme.replace(/--color-[\w-]+:[^;}]+;?/g, '');
  return {
    variables: decls.length,
    gzip: gz(only),
    gzipPerVariable: decls.length ? gz(only) / decls.length : 0,
    themeWithoutColoursGzip: gz(rest),
  };
};
const gz = (s) => gzipSync(s, { level: 9 }).length;
const min = async (css) => (await transform(css, { loader: 'css', minify: true })).code;
const bytes = (s) => Buffer.byteLength(s);

const results = {
  machine: {
    cpu: os.cpus()[0].model,
    cpus: os.cpus().length,
    memoryBytes: os.totalmem(),
    os: `${os.type()} ${os.release()}`,
    node: process.version,
    platform: `${process.platform} ${process.arch}`,
    ...gitInfo,
    tailwindcss: version('tailwindcss'),
    esbuild: version('esbuild'),
  },
  date: new Date().toISOString(),
  runs: { warmup: WARMUP, measured: RUNS, passes: PASSES },
  inputs: {},
};
let failed = false;
const rows = [];

const spread = (xs) => stats(xs);
async function onePass(candidates) {
  const ours = await time(() => compile(OURS, { candidates }));
  // Setup included: Tailwind's compile (parse the stylesheet) and build, timed together.
  const twFull = await time(async () => (await freshTailwind()).build(candidates));
  // Cold build only: a fresh compiler per run, its compile untimed, then one timed build.
  const twCold = await time((c) => c.build(candidates), freshTailwind);
  // Incremental: a warm compiler that built the list, then the list plus one new class each run.
  const warm = await freshTailwind();
  warm.build(candidates);
  const extra = (i) => `w-[${1000 + i}px]`;
  const twInc = await time((_, i) => warm.build([...candidates, extra(i)]));
  const oursInc = await time((_, i) => compile(OURS, { candidates: [...candidates, extra(i)] }));
  const oursEngine = createEngine(OURS);
  oursEngine.build(candidates);
  const oursEngineInc = await time((_, i) => oursEngine.build([...candidates, extra(i)]));
  return { ours, twFull, twCold, twInc, oursInc, oursEngineInc };
}
// Per metric: the median of the pass medians, and the min and max across passes. Ratios are per pass first.
const across = (passes, f) => {
  const xs = passes.map(f);
  return { ...spread(xs), passes: xs };
};

for (const [name, candidates] of Object.entries(inputs)) {
  const passes = [];
  for (let p = 0; p < PASSES; p++) passes.push(await onePass(candidates));
  const med = (k) => across(passes, (r) => r[k].median);
  const ratio = (a, b) => across(passes, (r) => r[a].median / r[b].median);
  const timeMs = {
    ours: med('ours'),
    tailwindCompilePlusBuild: med('twFull'),
    tailwindColdBuildOnly: med('twCold'),
    buildRatioSetupIncluded: ratio('ours', 'twFull'),
    buildRatioColdBuildOnly: ratio('ours', 'twCold'),
    incremental: {
      ours: med('oursInc'),
      oursEngine: med('oursEngineInc'),
      tailwindWarm: med('twInc'),
      ratio: ratio('oursInc', 'twInc'),
      engineRatio: ratio('oursEngineInc', 'twInc'),
    },
    oursPerCandidate: across(passes, (r) => r.ours.median / candidates.length),
    tailwindPerCandidate: across(passes, (r) => r.twFull.median / candidates.length),
  };
  const oursRaw = compile(OURS, { candidates, minify: false }).css;
  const oursNative = compile(OURS, { candidates, minify: true }).css;
  const twRaw = (await freshTailwind()).build(candidates);
  const oursMin = await min(oursRaw);
  const twMin = await min(twRaw);
  const L = { ours: await layers(oursRaw), tailwind: await layers(twRaw) };
  const layerGzip = {
    ours: Object.fromEntries(Object.entries(L.ours.text).map(([k, v]) => [k, gz(v)])),
    tailwind: Object.fromEntries(Object.entries(L.tailwind.text).map(([k, v]) => [k, gz(v)])),
  };
  const layerNotes = {
    propertyRules: { ours: L.ours.propertyRules, tailwind: L.tailwind.propertyRules },
    otherContents: { ours: L.ours.otherContents, tailwind: L.tailwind.otherContents },
    themeColours: { ours: colours(L.ours.text.theme), tailwind: colours(L.tailwind.text.theme) },
  };
  const size = {
    oursEsbuildMin: { bytes: bytes(oursMin), gzip: gz(oursMin) },
    tailwindEsbuildMin: { bytes: bytes(twMin), gzip: gz(twMin) },
    oursOwnMinify: { bytes: bytes(oursNative), gzip: gz(oursNative) },
    tailwindRaw: { bytes: bytes(twRaw), gzip: gz(twRaw) },
  };
  const gate = size.oursEsbuildMin.gzip <= size.tailwindEsbuildMin.gzip;
  const gated = name !== 'unknown-heavy';
  if (gated && !gate) failed = true;
  results.inputs[name] = {
    candidates: candidates.length,
    timeMs,
    size,
    layerGzip,
    layerNotes,
    sizeGate: gated ? (gate ? 'pass' : 'fail') : 'not gated',
  };
  const f = (n) => n.toFixed(1);
  const r2 = (x) => `${x.median.toFixed(2)}x (${x.min.toFixed(2)}-${x.max.toFixed(2)})`;
  const inc = timeMs.incremental;
  rows.push(
    `${name} (${candidates.length} candidates), median (min-max) across ${PASSES} passes`,
    `  time ms  ours ${f(timeMs.ours.median)}  tailwind compile+build ${f(timeMs.tailwindCompilePlusBuild.median)}  tailwind cold build only ${f(timeMs.tailwindColdBuildOnly.median)}`,
    `  ratio setup-included ${r2(timeMs.buildRatioSetupIncluded)}  cold build-only ${r2(timeMs.buildRatioColdBuildOnly)} (not gated)`,
    `  incremental (+1 class) ms  ours ${f(inc.ours.median)}  ours engine ${f(inc.oursEngine.median)}  tailwind warm ${f(inc.tailwindWarm.median)}  ratio ${r2(inc.ratio)}  engine ratio ${r2(inc.engineRatio)}`,
    `  gzip per layer  ours ${JSON.stringify(layerGzip.ours)}  tailwind ${JSON.stringify(layerGzip.tailwind)}`,
    `  @property rules ours ${layerNotes.propertyRules.ours} tailwind ${layerNotes.propertyRules.tailwind}; other: ours ${JSON.stringify(L.ours.otherContents)} tailwind ${JSON.stringify(L.tailwind.otherContents)}`,
    `  colour vars (count, gzip B/var) ours ${layerNotes.themeColours.ours.variables}, ${layerNotes.themeColours.ours.gzipPerVariable.toFixed(2)}  tailwind ${layerNotes.themeColours.tailwind.variables}, ${layerNotes.themeColours.tailwind.gzipPerVariable.toFixed(2)}; theme without colours gzip ours ${layerNotes.themeColours.ours.themeWithoutColoursGzip} tailwind ${layerNotes.themeColours.tailwind.themeWithoutColoursGzip}`,
    `  per candidate us  ours ${(timeMs.oursPerCandidate.median * 1000).toFixed(1)}  tailwind ${(timeMs.tailwindPerCandidate.median * 1000).toFixed(1)}`,
    `  esbuild-min bytes/gzip  ours ${size.oursEsbuildMin.bytes}/${size.oursEsbuildMin.gzip}  tailwind ${size.tailwindEsbuildMin.bytes}/${size.tailwindEsbuildMin.gzip}  gate ${results.inputs[name].sizeGate}`,
    `  ours own minify ${size.oursOwnMinify.bytes}/${size.oursOwnMinify.gzip}  tailwind raw ${size.tailwindRaw.bytes}/${size.tailwindRaw.gzip}`,
  );
}

writeFileSync(new URL('./results.json', import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(
  `${results.machine.cpu}, Node ${results.machine.node}, ${WARMUP} warm-ups + ${RUNS} runs per pass\n${rows.join('\n')}`,
);
if (failed) {
  console.error("size gate FAILED: our gzip is larger than Tailwind's");
  process.exit(1);
}
