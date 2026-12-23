// A dev script: importing the .ts files needs Node 22.18+ (type stripping).
// Our vocabulary against Tailwind 4.3.5's own class list, per family and in total. Run `npm run build` first.
import { compile } from '../dist/index.js';
import { familyOf } from '../test/parity/families.ts';
import { tailwindClasses } from '../test/parity/tailwind-list.ts';

const all = tailwindClasses();
const ours = new Set(
  compile('@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";', { candidates: all })
    .classes,
);
const families = new Map();
for (const c of all) {
  const name = familyOf(c);
  const f = families.get(name) ?? { covered: 0, total: 0 };
  families.set(name, f);
  f.total++;
  if (ours.has(c)) f.covered++;
}
const missing = ({ covered, total }) => total - covered;
const pct = (n, d) => `${((100 * n) / d).toFixed(1)}%`;
for (const [name, f] of [...families].sort((a, b) => missing(b[1]) - missing(a[1]) || a[0].localeCompare(b[0])))
  console.log(
    `${name.padEnd(18)} ${String(f.covered).padStart(5)} / ${String(f.total).padEnd(5)} ${pct(f.covered, f.total)}`,
  );
console.log(`\ntotal: ${ours.size} / ${all.length} (${pct(ours.size, all.length)}) in ${families.size} families`);
