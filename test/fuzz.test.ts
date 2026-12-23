import { expect, it } from 'vitest';
import { compile } from '../src/index.js';

const IMPORT = '@import "@brishstack/css";';
const isHex = (c: string | undefined) => c !== undefined && /[0-9a-fA-F]/.test(c);
const isSpace = (c: string | undefined) => c === ' ' || c === '\t' || c === '\n';

/** The structural and bad tokens of `s`, after CSS Syntax 3: `{ } ; < @`, COMMENT, BADSTRING, BADURL. */
function tokens(s: string): string[] {
  const out: string[] = [];
  let i = 0;
  const esc = () => {
    i++;
    if (!isHex(s[i])) return void i++;
    for (let k = 0; k < 6 && isHex(s[i]); k++) i++;
    if (isSpace(s[i])) i++;
  };
  while (i < s.length) {
    const c = s[i] as string;
    if (c === '/' && s[i + 1] === '*') {
      out.push('COMMENT');
      const end = s.indexOf('*/', i + 2);
      i = end < 0 ? s.length : end + 2;
    } else if (c === '"' || c === "'") {
      i++;
      let bad = true;
      while (i < s.length) {
        if (s[i] === c) {
          i++;
          bad = false;
          break;
        }
        if (s[i] === '\n') break;
        if (s[i] === '\\') {
          if (s[i + 1] === '\n') i += 2;
          else esc();
        } else i++;
      }
      if (bad) out.push('BADSTRING');
    } else if (c === '\\') esc();
    else if (/[\w-]/.test(c) || c > '\x7f') {
      const start = i;
      while (i < s.length && (/[\w-]/.test(s[i] as string) || (s[i] as string) > '\x7f' || s[i] === '\\'))
        if (s[i] === '\\') esc();
        else i++;
      const name = s
        .slice(start, i)
        .replace(/\\(?:75|55) ?/gi, 'u')
        .replace(/\\(?:72|52) ?/gi, 'r')
        .replace(/\\(?:6c|4c) ?/gi, 'l')
        .replaceAll('\\', '')
        .toLowerCase();
      if (name !== 'url' || s[i] !== '(') continue;
      let j = i + 1;
      while (isSpace(s[j])) j++;
      if (s[j] === '"' || s[j] === "'") continue;
      i = j;
      let bad = false;
      while (i < s.length) {
        const d = s[i] as string;
        if (d === ')') break;
        if (isSpace(d)) {
          while (isSpace(s[i])) i++;
          bad = s[i] !== ')';
          break;
        }
        if (d === '"' || d === "'" || d === '(' || d < ' ') {
          bad = true;
          break;
        }
        if (d === '\\') esc();
        else i++;
      }
      if (bad) {
        out.push('BADURL');
        while (i < s.length && s[i] !== ')')
          if (s[i] === '\\') esc();
          else i++;
      }
      i++;
    } else {
      if ('{};<@'.includes(c)) out.push(c);
      i++;
    }
  }
  return out;
}

const PIECES = [
  ...['a', '1', '-', '_', '(', ')', '[', ']', '{', '}', ';', ':', "'", '"', '\\', '/', '*', '<', '>', '@', ' '],
  ...['url(', 'URL(', 'u\\72l(', 'u\\72 l(', 'calc(', '!', '#', ',', '%', '\n', '\t', '\0', '\x7f'],
  ...['7d', '3c', '\\7d ', '\\3c ', '\\_', '/*', '*/', '</style', '&'],
];
const SHAPES: ((p: string) => string)[] = [
  (p) => `w-[${p}]`,
  (p) => `bg-[${p}]`,
  (p) => `[color:${p}]`,
  (p) => `bg-chili-500/[${p}]`,
  (p) => `hover:md:text-[${p}]!`,
  (p) => `!shadow-[${p}]`,
  (p) => `content-[${p}]`,
  (p) => `-m-[${p}]`,
  (p) => `[--x:${p}]`,
  (p) => p,
  (p) => `bg-[url(${p})]`,
  (p) => `text-lg/[${p}]`,
  (p) => `dark:${p}:p-4`,
  (p) => `w-(${p})`,
  // gradients, bare-root modifiers, stops and the bg data types
  (p) => `-bg-linear-[${p}]`,
  (p) => `bg-radial-[${p}]`,
  (p) => `bg-conic-[${p}]`,
  (p) => `bg-radial/[${p}]`,
  (p) => `bg-linear-45/[${p}]`,
  (p) => `bg-linear-to-r/[${p}]`,
  (p) => `shadow/[${p}]`,
  (p) => `from-[${p}]`,
  (p) => `via-[length:${p}]`,
  (p) => `to-[${p}]/50`,
  (p) => `shadow-[${p}]/[${p}]`,
  (p) => `placeholder-[${p}]`,
  (p) => `bg-[${['length', 'url', 'image', 'color'][p.length % 4]}:${p}]`,
  // borders and edges: rings, outlines, the children's selector, logical sides
  (p) => `ring-[${p}]`,
  (p) => `inset-ring-[${p}]/[${p}]`,
  (p) => `ring-offset-[length:${p}]`,
  (p) => `outline-[${p}]`,
  (p) => `-outline-offset-[${p}]`,
  (p) => `divide-[${p}]`,
  (p) => `hover:divide-x-[${p}]`,
  (p) => `space-x-[${p}]`,
  (p) => `-space-y-[${p}]!`,
  (p) => `border-s-[${p}]`,
  (p) => `border-bs-[${p}]`,
  // layout and spacing extras
  (p) => `aspect-[${p}]`,
  (p) => `aspect-${p}/${p}`,
  (p) => `columns-[${p}]`,
  (p) => `object-[${p}]`,
  (p) => `-scroll-m-[${p}]`,
  (p) => `scroll-pbs-[${p}]`,
  (p) => `-order-[${p}]`,
  (p) => `max-inline-[${p}]`,
  (p) => `-inset-be-[${p}]`,
  (p) => `md:container${p}`,
  // grid
  (p) => `grid-cols-[${p}]`,
  (p) => `grid-rows-[${p}]`,
  (p) => `-col-[${p}]`,
  (p) => `row-[${p}]`,
  (p) => `auto-cols-[${p}]`,
  (p) => `auto-rows-[${p}]`,
  (p) => `col-span-[${p}]`,
  (p) => `-col-start-[${p}]`,
  (p) => `grid-cols-${p}`,
  // typography extras; content-[…] is above
  (p) => `-indent-[${p}]`,
  (p) => `line-clamp-[${p}]`,
  (p) => `list-[${p}]`,
  (p) => `list-image-[${p}]`,
  (p) => `before:content-['${p}']`,
  (p) => `-underline-offset-[${p}]`,
  (p) => `decoration-[${p}]`,
  (p) => `text-shadow-[${p}]/[${p}]`,
  (p) => `tab-[${p}]`,
  (p) => `align-[${p}]`,
  // M3 variants (bracketed & named)
  (p) => `data-[${p}]:flex`,
  (p) => `aria-[${p}]:flex`,
  (p) => `supports-[${p}]:flex`,
  (p) => `has-[${p}]:flex`,
  (p) => `not-[${p}]:flex`,
  (p) => `in-[${p}]:flex`,
  (p) => `nth-[${p}]:flex`,
  (p) => `min-[${p}]:flex`,
  (p) => `max-[${p}]:flex`,
  (p) => `@min-[${p}]:flex`,
  (p) => `@md/${p}:flex`,
  (p) => `group-hover/${p}:flex`,
  (p) => `peer-checked/${p}:flex`,
  (p) => `[&>${p}]:flex`,
  (p) => `[@media(${p})]:flex`,
];

it('never lets a hostile class escape its declaration (20,000 seeded cases)', () => {
  let seed = 7;
  const random = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return Math.floor((seed / 0x80000000) * n);
  };
  const bad: string[] = [];
  let accepted = 0;
  for (let t = 0; t < 20000; t++) {
    let p = '';
    for (let k = 1 + random(10); k > 0; k--) p += PIECES[random(PIECES.length)];
    const raw = (SHAPES[random(SHAPES.length)] as (p: string) => string)(p);
    const { css, classes } = compile(IMPORT, { candidates: [raw], minify: random(2) === 1 });
    if (!classes.length) continue;
    accepted++;
    const utilities = css.slice(css.indexOf('@layer bs.utilities'));
    const tk = tokens(utilities);
    const count = (x: string) => tk.filter((y) => y === x).length;
    const declarations = (utilities.match(/[{;]\s*-{0,2}[a-z-]+\s*:/g) ?? []).length;
    if (
      /<\/style/i.test(css) ||
      tk.some((x) => x.startsWith('BAD') || x === 'COMMENT' || x === '<') ||
      count('{') !== count('}') ||
      count(';') > declarations
    )
      bad.push(`${JSON.stringify(raw)} ${tk.join('')}`);
  }
  expect(bad).toEqual([]);
  expect(accepted).toBeGreaterThan(500);
}, 60_000);

it('the tokenizer sees what it must', () => {
  expect(tokens('a{b:"x\n}')).toContain('BADSTRING');
  expect(tokens("a{b:url(x'y)}")).toContain('BADURL');
  expect(tokens('a{b:u\\72 l(x y)}')).toContain('BADURL');
  expect(tokens('a{b:url( x )}')).toEqual(['{', '}']);
  expect(tokens('a/*b*/{}')).toContain('COMMENT');
  expect(tokens('@media{<}')).toEqual(['@', '{', '<', '}']);
  expect(tokens('a{b:"\\"}"}')).toEqual(['{', '}']);
});
