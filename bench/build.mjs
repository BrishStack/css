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
import { compile } from '../dist/index.js';
import { createRegistry } from '../dist/utilities/index.js';

const WARMUP = 3;
const RUNS = 15;
const OURS = '@import "@brishstack/css";';
const TW = '@import "tailwindcss";';
const modules = fileURLToPath(new URL('../node_modules/', import.meta.url));
const twRoot = join(modules, 'tailwindcss');
const version = (pkg) => JSON.parse(readFileSync(join(modules, pkg, 'package.json'), 'utf8')).version;
const sha = () => {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dirname(modules), encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
};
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
// A top-level @layer block per layer name (without our bs. prefix), each esbuild-minified and gzipped.
async function layers(css) {
  const parts = {};
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === ';' && depth === 0) start = i + 1;
    else if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) {
      const block = css.slice(start, i + 1).trim();
      start = i + 1;
      const name = /^@layer\s+(?:bs\.)?(\w+)\s*\{/.exec(block)?.[1] ?? 'other';
      parts[name] = `${parts[name] ?? ''}${block}\n`;
    }
  }
  const out = {};
  for (const [name, css] of Object.entries(parts)) out[name] = gz(await min(css));
  return out;
}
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
    gitSha: sha(),
    tailwindcss: version('tailwindcss'),
    esbuild: version('esbuild'),
  },
  date: new Date().toISOString(),
  runs: { warmup: WARMUP, measured: RUNS },
  inputs: {},
};
let failed = false;
const rows = [];

for (const [name, candidates] of Object.entries(inputs)) {
  const oursMs = await time(() => compile(OURS, { candidates }));
  // Setup included: Tailwind's compile (parse the stylesheet) and build, timed together.
  const twMs = await time(async () => (await freshTailwind()).build(candidates));
  // Cold build only: a fresh compiler per run, its compile untimed, then one timed build.
  const twBuildMs = await time((c) => c.build(candidates), freshTailwind);
  // Incremental: a warm compiler that built the list, then the list plus one new class each run.
  const warm = await freshTailwind();
  warm.build(candidates);
  const extra = (i) => `w-[${1000 + i}px]`;
  const twIncMs = await time((_, i) => warm.build([...candidates, extra(i)]));
  const oursIncMs = await time((_, i) => compile(OURS, { candidates: [...candidates, extra(i)] }));
  const oursRaw = compile(OURS, { candidates, minify: false }).css;
  const oursNative = compile(OURS, { candidates, minify: true }).css;
  const twRaw = (await freshTailwind()).build(candidates);
  const oursMin = await min(oursRaw);
  const twMin = await min(twRaw);
  const layerGzip = { ours: await layers(oursRaw), tailwind: await layers(twRaw) };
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
    timeMs: {
      ours: oursMs,
      tailwindCompilePlusBuild: twMs,
      tailwindColdBuildOnly: twBuildMs,
      buildRatioSetupIncluded: oursMs.median / twMs.median,
      buildRatioColdBuildOnly: oursMs.median / twBuildMs.median,
      incremental: {
        ours: oursIncMs,
        tailwindWarm: twIncMs,
        ratio: oursIncMs.median / twIncMs.median,
      },
      oursPerCandidateMedian: oursMs.median / candidates.length,
      tailwindPerCandidateMedian: twMs.median / candidates.length,
    },
    size,
    layerGzip,
    sizeGate: gated ? (gate ? 'pass' : 'fail') : 'not gated',
  };
  const f = (n) => n.toFixed(1);
  rows.push(
    `${name} (${candidates.length} candidates)`,
    `  time ms  ours ${f(oursMs.median)} [${f(oursMs.min)}-${f(oursMs.max)}]  tailwind compile+build ${f(twMs.median)} [${f(twMs.min)}-${f(twMs.max)}]  tailwind cold build only ${f(twBuildMs.median)}  ratio ${(oursMs.median / twMs.median).toFixed(2)}x setup-included, ${(oursMs.median / twBuildMs.median).toFixed(2)}x cold build-only (not gated)`,
    `  incremental (+1 class) ms  ours ${f(oursIncMs.median)}  tailwind warm ${f(twIncMs.median)}  ratio ${(oursIncMs.median / twIncMs.median).toFixed(2)}x`,
    `  gzip per layer  ours ${JSON.stringify(layerGzip.ours)}  tailwind ${JSON.stringify(layerGzip.tailwind)}`,
    `  per candidate us  ours ${((oursMs.median / candidates.length) * 1000).toFixed(1)}  tailwind ${((twMs.median / candidates.length) * 1000).toFixed(1)}`,
    `  esbuild-min bytes/gzip  ours ${size.oursEsbuildMin.bytes}/${size.oursEsbuildMin.gzip}  tailwind ${size.tailwindEsbuildMin.bytes}/${size.tailwindEsbuildMin.gzip}  gate ${results.inputs[name].sizeGate}`,
    `  ours own minify ${size.oursOwnMinify.bytes}/${size.oursOwnMinify.gzip}  tailwind raw ${size.tailwindRaw.bytes}/${size.tailwindRaw.gzip}`,
  );
}

writeFileSync(new URL('./results.json', import.meta.url), `${JSON.stringify(results, null, 2)}\n`);
console.log(
  `${results.machine.cpu}, Node ${results.machine.node}, ${WARMUP} warm-ups + ${RUNS} runs\n${rows.join('\n')}`,
);
if (failed) {
  console.error("size gate FAILED: our gzip is larger than Tailwind's");
  process.exit(1);
}
