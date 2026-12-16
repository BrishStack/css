// Build time and output size against Tailwind. Run after `npm run build`. Only size is gated.
import { readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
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
const twRoot = resolve('node_modules/tailwindcss');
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
async function time(fn) {
  for (let i = 0; i < WARMUP; i++) await fn();
  const ts = [];
  for (let i = 0; i < RUNS; i++) {
    const t = performance.now();
    await fn();
    ts.push(performance.now() - t);
  }
  return stats(ts);
}
const gz = (s) => gzipSync(s, { level: 9 }).length;
const min = async (css) => (await transform(css, { loader: 'css', minify: true })).code;
const bytes = (s) => Buffer.byteLength(s);

const results = {
  machine: { cpu: os.cpus()[0].model, node: process.version, platform: `${process.platform} ${process.arch}` },
  date: new Date().toISOString(),
  runs: { warmup: WARMUP, measured: RUNS },
  inputs: {},
};
let failed = false;
const rows = [];

for (const [name, candidates] of Object.entries(inputs)) {
  const oursMs = await time(() => compile(OURS, { candidates }));
  const twMs = await time(async () => (await twCompile(TW, { loadStylesheet, base: twRoot })).build(candidates));
  const twCompiler = await twCompile(TW, { loadStylesheet, base: twRoot });
  const twBuildMs = await time(() => twCompiler.build(candidates));

  const oursRaw = compile(OURS, { candidates, minify: false }).css;
  const oursNative = compile(OURS, { candidates, minify: true }).css;
  const twRaw = twCompiler.build(candidates);
  const oursMin = await min(oursRaw);
  const twMin = await min(twRaw);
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
      tailwindBuildOnly: twBuildMs,
      buildRatioMedian: oursMs.median / twMs.median,
      oursPerCandidateMedian: oursMs.median / candidates.length,
      tailwindPerCandidateMedian: twMs.median / candidates.length,
    },
    size,
    sizeGate: gated ? (gate ? 'pass' : 'fail') : 'not gated',
  };
  const f = (n) => n.toFixed(1);
  rows.push(
    `${name} (${candidates.length} candidates)`,
    `  time ms  ours ${f(oursMs.median)} [${f(oursMs.min)}-${f(oursMs.max)}]  tailwind compile+build ${f(twMs.median)} [${f(twMs.min)}-${f(twMs.max)}]  tailwind build only ${f(twBuildMs.median)}  ratio ${(oursMs.median / twMs.median).toFixed(2)}x (not gated)`,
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
