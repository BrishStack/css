/**
 * Computed-style parity with Tailwind v4, in Chromium, Firefox and WebKit.
 *
 * `test/parity/setup.ts` compiles the corpus (Tailwind's own classes in the enabled families of
 * `test/parity/families.ts`, plus their `hover:`, `md:`, `dark:` and `before:` forms) with our
 * engine and with Tailwind, in Node. Here each stylesheet
 * is adopted by its own shadow root inside an iframe of a known width, so the two never touch
 * and media queries see a viewport we control.
 *
 * For each class, a probe with the class and a probe without it sit in fixed-size parents; the
 * computed properties that differ between them are that class's effect. A second pair repeats
 * this over non-initial styles (ALT), so a class that sets an initial value shows an effect too;
 * every class must show one. Both systems must have the same
 * effect, and each class must declare the same properties in both sheets, except:
 * - colour-valued properties, where only the property set must match (the unit parity test compares the values),
 *   unless the class's colour is `current`, `inherit`, `transparent`, `black` or `white`;
 * - `box-shadow` and `text-shadow`, compared with their colours removed: same layers, offsets,
 *   blur and spread;
 * - `background-image`, compared with its colours removed too: a gradient's colour stops are
 *   palette colours, so the type, direction, interpolation, stop count and stop positions must match;
 *   the computed `text-decoration` shorthand, which carries `decoration-*`'s colour, likewise;
 * - custom properties, whose names differ by design (`--bs-*` and `--tw-*`);
 * - entries in `test/parity/known.ts`, each with its reason.
 *
 * The ALT baseline also reads each system's composition variables (gradient stops, shadow and ring
 * colours) with non-initial values, so a class that only sets one (`from-*`, `shadow-red-500`,
 * `ring-offset-white`) shows an effect. `placeholder-*` classes are read on an input's `::placeholder`
 * where the browser computes it (Firefox, WebKit); Chromium does not, so there the structural checks
 * cover them alone.
 * The structural checks read Tailwind's @supports fallbacks for older colour engines as the branch
 * every target browser takes, which is the one we write.
 *
 * Variants:
 * - `md:` is checked by computation: its effect must match at 768px (inside `width >= 48rem`)
 *   and at 767px (outside it, where both effects must be empty);
 * - `before:` is checked by computation on the `::before` pseudo-element;
 * - `hover:` and `dark:` cannot be triggered from a unit test without extra machinery, so the
 *   computed check leaves them out. All four variants are also checked structurally: the
 *   class's rules sit under the same at-rule conditions with the same selector in both sheets,
 *   and they carry exactly the base class's declarations (`before:` may add `content`), whose
 *   effect the computed check covers.
 */
import { describe, expect, inject, it } from 'vitest';
import { server } from 'vitest/browser';
import { CHILD_FAMILIES, familyOf } from '../parity/families.js';
import { known, noBefore } from '../parity/known.js';

const { ours, tailwind, classes } = inject('parity');
const systems = { ours, tailwind } as const;
type System = keyof typeof systems;
type Effect = Record<string, string>;

// Second baseline: non-initial values, so a class that sets an initial value still shows an effect.
// It sits in each system's components layer: above preflight, below utilities.
const ALT = [
  'position:relative',
  'display:inline-block',
  'visibility:hidden',
  'box-sizing:content-box',
  'overflow:hidden',
  'flex:2 2 3px',
  'flex-direction:column',
  'flex-wrap:wrap',
  'justify-content:center',
  'align-items:center',
  'align-self:center',
  'align-content:center',
  'order:1',
  'z-index:1',
  'inset:3px',
  'gap:3px',
  'padding:3px',
  'margin:3px',
  'width:3px',
  'min-width:1px',
  'max-width:500px',
  'height:3px',
  'min-height:1px',
  'max-height:500px',
  'font-family:serif',
  'font-size:13px',
  'font-weight:700',
  'font-style:italic',
  'font-stretch:condensed',
  'line-height:3',
  'letter-spacing:3px',
  'text-align:right',
  'text-decoration-line:underline',
  'text-transform:uppercase',
  'text-overflow:ellipsis',
  'white-space:pre',
  'border:3px dashed rgb(4, 5, 6)',
  'border-radius:3px',
  'border-collapse:collapse',
  'border-spacing:3px',
  'opacity:.5',
  'color:rgb(1, 2, 3)',
  'background-color:rgb(1, 2, 3)',
  'background-size:3px',
  'background-attachment:fixed',
  'background-clip:content-box',
  'background-origin:content-box',
  'background-position:center',
  'background-repeat:no-repeat',
  'accent-color:rgb(7, 8, 9)',
  'caret-color:rgb(7, 8, 9)',
  'text-decoration-color:rgb(7, 8, 9)',
  'outline:3px dotted rgb(7, 8, 9)',
  'outline-offset:3px',
  'fill:rgb(7, 8, 9)',
  'stroke:rgb(7, 8, 9)',
  'stroke-width:3',
  'isolation:isolate',
  'aspect-ratio:2',
  'table-layout:fixed',
  'scroll-margin:3px',
  'scroll-snap-align:start',
  'scroll-snap-stop:always',
  'overscroll-behavior:contain',
  '-webkit-box-decoration-break:clone',
  'box-decoration-break:clone',
  'object-fit:contain',
  'object-position:left top',
  'overflow-wrap:anywhere',
  'word-break:break-all',
  'grid-column:2 / 3',
  'grid-row:2 / 3',
  'grid-auto-columns:3px',
  'grid-auto-rows:3px',
  'grid-template-columns:3px',
  'grid-template-rows:3px',
  'grid-auto-flow:column',
  'justify-items:center',
  'justify-self:center',
  'text-indent:3px',
  'vertical-align:top',
  'text-decoration-style:dotted',
  'text-decoration-thickness:3px',
  'text-underline-offset:3px',
  '-webkit-hyphens:none',
  'hyphens:none',
  'tab-size:3',
  'font-variant-numeric:tabular-nums',
  '-webkit-font-smoothing:antialiased',
  '-moz-osx-font-smoothing:grayscale',
  'transform-origin:10px 10px',
  'perspective:300px',
  'perspective-origin:10px 10px',
  'translate:10px',
  'scale:2',
  'rotate:10deg',
  'transform:translateX(10px)',
  '--P-rotate-x:rotateX(45deg)',
  'transform-style:preserve-3d',
  'transform-box:border-box',
  'backface-visibility:hidden',
  'transition-behavior:allow-discrete',
  '--P-duration:500ms',
  'transition-duration:var(--P-duration, 150ms)',
  '--P-ease:linear',
  'transition-timing-function:var(--P-ease, ease-in)',
  'will-change:transform',
  'background-blend-mode:multiply',
  'mix-blend-mode:multiply',
  '--P-blur:blur(4px)',
  '--P-drop-shadow-color:rgb(7, 8, 9)',
  '--P-drop-shadow-size:drop-shadow(3px 3px 3px var(--P-drop-shadow-color, rgb(4, 5, 6)))',
  '--P-drop-shadow:var(--P-drop-shadow-size)',
  'filter:var(--P-blur, ) var(--P-drop-shadow, )',
  '--P-backdrop-blur:blur(4px)',
  '-webkit-backdrop-filter:var(--P-backdrop-blur, )',
  'backdrop-filter:var(--P-backdrop-blur, )',
  // Composition variables, read below, so a class that sets only one has an effect. `--P-` is each system's prefix.
  '--P-gradient-position:to right',
  '--P-gradient-from:rgb(7, 8, 9)',
  '--P-gradient-via:rgb(7, 8, 9)',
  '--P-gradient-to:rgb(7, 8, 9)',
  '--P-gradient-from-position:12%',
  '--P-gradient-via-position:41%',
  '--P-gradient-to-position:88%',
  '--P-gradient-via-stops:var(--P-gradient-position), var(--P-gradient-from) var(--P-gradient-from-position), var(--P-gradient-via) var(--P-gradient-via-position), var(--P-gradient-to) var(--P-gradient-to-position)',
  '--P-gradient-stops:var(--P-gradient-via-stops)',
  '--P-shadow-color:rgb(7, 8, 9)',
  '--P-inset-shadow-color:rgb(7, 8, 9)',
  '--P-text-shadow-color:rgb(7, 8, 9)',
  'text-shadow:3px 3px 3px var(--P-text-shadow-color, rgb(4, 5, 6))',
  '--P-ring-color:rgb(7, 8, 9)',
  '--P-ring-offset-color:rgb(7, 8, 9)',
  '--P-inset-ring-color:rgb(7, 8, 9)',
  // Tailwind's ring composition, so ring-inset and a ring-offset width alone have an effect too.
  '--P-ring-offset-width:3px',
  '--P-ring-shadow:var(--P-ring-inset, ) 0 0 0 1px var(--P-ring-color, rgb(4, 5, 6))',
  '--P-inset-ring-shadow:inset 0 0 0 1px var(--P-inset-ring-color, rgb(4, 5, 6))',
  '--P-ring-offset-shadow:var(--P-ring-inset, ) 0 0 0 var(--P-ring-offset-width) var(--P-ring-offset-color, rgb(4, 5, 6))',
  'box-shadow:inset 3px 3px 3px var(--P-inset-shadow-color, rgb(4, 5, 6)), 3px 3px 3px 3px var(--P-shadow-color, rgb(4, 5, 6)), var(--P-inset-ring-shadow), var(--P-ring-offset-shadow), var(--P-ring-shadow)',
  'container-type:inline-size',
  '-webkit-appearance:menulist',
  'appearance:menulist',
  'caption-side:bottom',
  'contain:strict',
  'cursor:pointer',
  'field-sizing:content',
  'forced-color-adjust:none',
  'pointer-events:none',
  'resize:both',
  'color-scheme:dark',
  'scroll-behavior:smooth',
  'scrollbar-width:thin',
  'scrollbar-gutter:stable',
  '-webkit-user-select:none',
  'user-select:none',
  'touch-action:none',
  'zoom:2',
  '-webkit-mask-composite:source-out',
  'mask-composite:subtract',
  'mask-mode:alpha',
  'mask-type:alpha',
  'mask-size:cover',
  'mask-repeat:no-repeat',
  'mask-position:center',
  '-webkit-mask-origin:content-box',
  'mask-origin:content-box',
  '-webkit-mask-clip:content-box',
  'mask-clip:content-box',
].join(';');
// The ALT probe's children: margins and borders that read the reverse variables, so `space-x-reverse` and a zero
// space or divide width alone have an effect.
const ALT_CHILD = [
  // neither the parent's border colour nor its text colour, so divide-inherit and divide-current have an effect
  'border:3px dashed rgb(10, 11, 12)',
  ...['x', 'y'].flatMap((axis) => {
    const flip = (v: string) => `calc(3px * var(${v}, 0)) calc(5px * calc(1 - var(${v}, 0)))`;
    const side = axis === 'x' ? 'inline' : 'block';
    return [
      `margin-${side}:${flip(`--P-space-${axis}-reverse`)}`,
      `border-${side}-width:${flip(`--P-divide-${axis}-reverse`)}`,
    ];
  }),
].join(';');
const prefix: Record<System, string> = { ours: '--bs-', tailwind: '--tw-' };
/**
 * More ALT styles, each only on the probes of the classes it matches, with a plain probe of its own as their baseline.
 * - a gradient on every ALT probe makes Chromium's computed style very slow;
 * - a float blockifies `display`, so `block` would show no effect;
 * - multi-column and snap containers on every probe make WebKit very slow;
 * - snap-proximity needs a strictness other than the initial proximity;
 * - list styles (an image) and content on every probe and its ::before cost the browsers too much memory.
 */
const TARGETED: [test: RegExp, name: string, styles: string][] = [
  [/(?:^|:)(?:(?:from|via|to)-|bg-none$)/, 'stops', 'background-image: linear-gradient(var(--P-gradient-stops))'],
  [/(?:^|:)(?:float|clear)-/, 'floats', 'float: left; clear: both'],
  [
    /(?:^|:)(?:columns|break-(?:before|after|inside))-/,
    'multicol',
    'columns: 2; break-before: page; break-after: page; break-inside: avoid',
  ],
  [/(?:^|:)list-/, 'lists', 'list-style: inside square linear-gradient(red, red)'],
  [/(?:^|:)animate-/, 'animate', 'animation: bounce 1s infinite'],
  [/(?:^|:)content-none$/, 'content', 'content: "x"'],
  [/(?:^|:)snap-(?!proximity$)/, 'snap', 'scroll-snap-type: x var(--P-scroll-snap-strictness)'],
  [
    /(?:^|:)snap-proximity$/,
    'snap strict',
    'scroll-snap-type: x var(--P-scroll-snap-strictness); --P-scroll-snap-strictness: mandatory',
  ],
  [
    /(?:^|:)mask-none$/,
    'mnone',
    'mask-image: linear-gradient(red, red); -webkit-mask-image: linear-gradient(red, red)',
  ],
  [
    /(?:^|:)mask-ellipse$/,
    'mellipse',
    'mask-image: radial-gradient(var(--P-mask-radial-shape) farthest-corner at 10% 20%, black, transparent); --P-mask-radial-shape: circle',
  ],
  [
    /(?:^|:)mask-(?:circle|radial-(?:at-|closest-|farthest-))/,
    'mradial',
    'mask-image: radial-gradient(var(--P-mask-radial-shape) var(--P-mask-radial-size) at var(--P-mask-radial-position), black, transparent); --P-mask-radial-shape: ellipse; --P-mask-radial-size: 3px 3px; --P-mask-radial-position: 10% 20%',
  ],
];
const targeted = (c: string) => TARGETED.find(([re]) => re.test(c));
const altSheet = (layer: string, system: System) => {
  const p = (css: string) => css.replaceAll('--P-', prefix[system]);
  const extra = TARGETED.map(([, name, css]) => {
    const sel = `.alt.${name.replace(' ', '.')}`;
    return `${sel}, ${sel}::before { ${p(css)} }`;
  }).join(' ');
  return `@layer ${layer} { .alt, .alt::before { ${p(ALT)} } ${extra} .alt-child { ${p(ALT_CHILD)} } }`;
};
const layers: Record<System, string> = { ours: 'bs.components', tailwind: 'components' };

const placeholder = /(?:^|:)placeholder-/;
// Classes that style the children: their probes get three, each compared on its own.
const CHILDREN = ['first', 'middle', 'last'];
const hasChildren = (c: string) => CHILD_FAMILIES.includes(familyOf(c));
/** Whether getComputedStyle reads an input's ::placeholder here. */
const readsPlaceholder = (() => {
  const style = document.createElement('style');
  style.textContent = '.pp::placeholder { color: rgb(1, 2, 3) }';
  const input = document.createElement('input');
  input.className = 'pp';
  document.body.append(style, input);
  const ok = getComputedStyle(input, '::placeholder').color === 'rgb(1, 2, 3)';
  style.remove();
  input.remove();
  return ok;
})();
// Colour classes whose value is not a palette colour: their values are compared too.
const plainColour = /-(?:current|inherit|transparent|black|white)$/;
const isColour = (p: string) => /(^|-)color$/.test(p) || p === 'fill' || p === 'stroke';
// Shadows and gradients: compared with their colours removed.
const isShadow = (p: string) =>
  /^(?:box-shadow|text-shadow|background-image|mask-image|-webkit-mask-image|text-decoration|filter|-webkit-backdrop-filter|backdrop-filter)$/.test(
    p,
  );
const withoutColours = (v: string) =>
  v
    .replace(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/g, 'C')
    .replace(/\b(?:transparent|currentcolor)\b/gi, 'C');

const atPropertyText: Record<System, string> = {
  ours: (systems.ours.match(/@property\s+[^{]+\{[^}]*\}/g) ?? []).join('\n'),
  tailwind: (systems.tailwind.match(/@property\s+[^{]+\{[^}]*\}/g) ?? []).join('\n'),
};

/** Renders every class of `list` into one iframe of `width`, once per system, then reads each effect. */
function effects(list: string[], width: number): Record<System, Effect[]> {
  const frame = document.createElement('iframe');
  frame.style.cssText = `border:0;width:${width}px;height:600px`;
  document.body.append(frame);
  frame.getBoundingClientRect();
  const win = frame.contentWindow as Window & typeof globalThis;
  const doc = frame.contentDocument as Document;
  const out = {} as Record<System, Effect[]>;
  try {
    const roots = {} as Record<System, { probes: HTMLElement[][]; plain: HTMLElement[]; root: ShadowRoot }>;
    for (const system of Object.keys(systems) as System[]) {
      const host = doc.createElement('div');
      doc.body.append(host);
      const root = host.attachShadow({ mode: 'open' });
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(systems[system]);
      const alt = new win.CSSStyleSheet();
      alt.replaceSync(altSheet(layers[system], system));
      root.adoptedStyleSheets = [sheet, alt];
      // Browsers ignore @property in a shadow tree, so register each system's at document level.
      // The names cannot clash: ours are --bs-*, Tailwind's --tw-*.
      const registrations = new win.CSSStyleSheet();
      registrations.replaceSync(atPropertyText[system]);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, registrations];
      const probe = (cls: string, tag = 'div', kids?: string) => {
        const parent = doc.createElement('div');
        // contain: a containing block for fixed probes too, so no probe depends on where it sits
        parent.style.cssText = 'position:relative;contain:layout;width:200px;height:100px';
        const el = doc.createElement(tag);
        el.className = cls;
        for (const _ of kids === undefined ? [] : CHILDREN)
          el.append(Object.assign(doc.createElement('div'), { className: kids }));
        parent.append(el);
        root.append(parent);
        return el;
      };
      const tag = (c: string) => (readsPlaceholder && placeholder.test(c) ? 'input' : 'div');
      roots[system] = {
        root,
        plain: [
          probe(''),
          probe('alt'),
          probe('', 'input'),
          probe('alt', 'input'),
          probe('', 'div', ''),
          probe('alt', 'div', 'alt-child'),
          ...TARGETED.map(([, name]) => probe(`alt ${name}`)),
        ],
        probes: list.map((c) => {
          const kids = (k: string) => (hasChildren(c) ? k : undefined);
          return [probe(c, tag(c), kids('')), probe(`alt ${targeted(c)?.[1] ?? ''} ${c}`, tag(c), kids('alt-child'))];
        }),
      };
    }
    // Render everything first, then read: one layout for all probes.
    for (const system of Object.keys(roots) as System[]) {
      const { plain, probes } = roots[system];
      const style = win.getComputedStyle(plain[0] as Element);
      const props = [...style].filter((p) => !p.startsWith('--'));
      const read = (el: Element, pseudo?: string) => {
        const s = win.getComputedStyle(el, pseudo);
        return props.map((p) => s.getPropertyValue(p));
      };
      const bases = plain.map((el) => [read(el), read(el, '::before'), read(el, '::placeholder')]);
      const [, , input, altInput] = bases;
      const childBases = plain.slice(4, 6).map((el) => [...el.children].map((kid) => read(kid)));
      out[system] = probes.map((els, i) => {
        const effect: Effect = {};
        const diff = (now: string[], was: string[], prefix: string) => {
          for (let j = 0; j < props.length; j++) if (now[j] !== was[j]) effect[prefix + props[j]] = now[j] as string;
        };
        els.forEach((el, k) => {
          const cls = list[i] as string;
          const t = k ? TARGETED.indexOf(targeted(cls) as (typeof TARGETED)[number]) : -1;
          const [base, baseBefore] = bases[t >= 0 ? 6 + t : k] as string[][];
          const prefix = k ? 'alt ' : '';
          if (readsPlaceholder && placeholder.test(cls)) {
            const [inputBase, , inputPlaceholder] = (k ? altInput : input) as string[][];
            diff(read(el), inputBase as string[], prefix);
            diff(read(el, '::placeholder'), inputPlaceholder as string[], `${prefix}::placeholder `);
            return;
          }
          diff(read(el), base as string[], prefix);
          if (hasChildren(cls))
            [...el.children].forEach((kid, j) => {
              diff(read(kid), childBases[k]?.[j] as string[], `${prefix}${CHILDREN[j]} child `);
            });
          if (cls.startsWith('before:')) diff(read(el, '::before'), baseBefore as string[], `${prefix}::before `);
        });
        return effect;
      });
    }
  } finally {
    for (const host of doc.body.children) {
      if (host.shadowRoot) host.shadowRoot.adoptedStyleSheets = [];
    }
    doc.adoptedStyleSheets = [];
    doc.body.innerHTML = '';
    frame.remove();
  }
  return out;
}

/** Each mismatch between the two effects of one class, as a readable line. */
function compare(cls: string, o: Effect, t: Effect): string[] {
  const skip = new Set(known[cls] ?? []);
  const lines: string[] = [];
  for (const p of new Set([...Object.keys(o), ...Object.keys(t)])) {
    if (skip.has(p)) continue;
    const prop = p.replace(/^(?:alt )?(?:::(?:before|placeholder) |(?:first|middle|last) child )?/, '');
    if (!(p in o) || !(p in t))
      lines.push(`${cls} ${p}: ours ${o[p] ?? '(unchanged)'}, tailwind ${t[p] ?? '(unchanged)'}`);
    else if (isColour(prop) && !plainColour.test(cls)) continue;
    else if (
      prop === 'transition-property'
        ? o[p]?.replaceAll('--bs-', '--P-') !== t[p]?.replaceAll('--tw-', '--P-')
        : isShadow(prop)
          ? withoutColours(o[p] as string) !== withoutColours(t[p] as string)
          : o[p] !== t[p]
    )
      lines.push(`${cls} ${p}: ours ${o[p]}, tailwind ${t[p]}`);
  }
  return lines;
}

// Classes per batch; VITE_PARITY_CHUNK lowers it where memory is short (hosted CI runners).
const CHUNK = Number((import.meta as { env?: Record<string, string> }).env?.VITE_PARITY_CHUNK) || 3000;
const heapMB = () => {
  const m = (performance as { memory?: { usedJSHeapSize: number } }).memory;
  return m ? `${(m.usedJSHeapSize / 1048576).toFixed(1)} MB` : 'n/a';
};

// VITE_PARITY_SAMPLE=10 checks every 10th class (pull requests); unset, every class (main and releases).
const sample = Number((import.meta as { env?: Record<string, string> }).env?.VITE_PARITY_SAMPLE) || 1;

function mismatches(all: string[], width: number, expectEffect: boolean): string[] {
  const list = sample > 1 ? all.filter((_, i) => i % sample === 0) : all;
  const before = heapMB();
  const out: string[] = [];
  let chunks = 0;
  for (let start = 0; start < list.length; start += CHUNK) {
    chunks++;
    const chunk = list.slice(start, start + CHUNK);
    const e = effects(chunk, width);
    for (let i = 0; i < chunk.length; i++) {
      const cls = chunk[i] as string;
      const [o, t] = [e.ours[i] as Effect, e.tailwind[i] as Effect];
      const exempt = cls in known || (!readsPlaceholder && placeholder.test(cls));
      const none = expectEffect && !exempt && !Object.keys(o).length && !Object.keys(t).length;
      if (none) out.push(`${cls}: no effect in either system against either baseline`);
      out.push(...compare(cls, o, t));
    }
  }
  console.info(
    `[parity:${server.browser}] width=${width} classes=${list.length} chunks=${chunks} heap: ${before} -> ${heapMB()}`,
  );
  return out;
}

type Rule = { conditions: string[]; selector: string; styles: CSSStyleDeclaration[] };

// Tailwind's own fallbacks, for browsers without lab() or color-mix(): every browser we target takes the
// @supports branch, the only one we write. In Tailwind's sheet only, the structural checks drop the condition,
// read it as part of its rule, and keep the last value; our sheet is read as written.
const MODERN = /in lab, red, red\)/;

/** A style rule's declarations, those nested in its fallback @supports included, in order. */
const styles = (r: CSSStyleRule | CSSGroupingRule): CSSStyleDeclaration[] => [
  ...('style' in r ? [r.style as CSSStyleDeclaration] : []),
  ...[...r.cssRules].flatMap((n) =>
    n.constructor.name === 'CSSNestedDeclarations'
      ? [(n as CSSStyleRule).style]
      : n instanceof CSSConditionRule && MODERN.test(n.conditionText)
        ? styles(n)
        : [],
  ),
];

/** Each style rule of a sheet, by its leading class selector, with the at-rule conditions around it (layers left out: their names differ). */
function rulesByClass(sheet: CSSStyleSheet, fallbacks: boolean): Map<string, Rule[]> {
  const out = new Map<string, Rule[]>();
  const walk = (rules: CSSRuleList, conditions: string[]) => {
    for (const r of rules) {
      if (r instanceof CSSStyleRule) {
        for (const s of r.selectorText.split(',')) {
          // a class, or the children's `:where(.class > :not(:last-child))`
          const esc = /^\s*(?::where\()?(\.(?:\\[\da-f]{1,6} ?|\\.|[\w-])+)/.exec(s)?.[1];
          if (!esc) continue;
          const rule = {
            conditions,
            selector: r.selectorText.replaceAll(esc, '.X'),
            styles: fallbacks ? styles(r) : [r.style],
          };
          // Tailwind's fallback split into several rules under the same conditions is one rule
          const same =
            fallbacks &&
            out.get(esc)?.find((o) => o.selector === rule.selector && `${o.conditions}` === `${conditions}`);
          if (same) same.styles.push(...rule.styles);
          else out.set(esc, [...(out.get(esc) ?? []), rule]);
          // Tailwind nests an at-rule in a rule (outline-hidden's forced-colors fallback); we write it after the
          // rule, so it reads as a rule of its own under one more condition
          if (fallbacks)
            for (const n of r.cssRules)
              if (n instanceof CSSConditionRule && !MODERN.test(n.conditionText))
                out.get(esc)?.push({
                  conditions: [...conditions, n.conditionText.replace(/\s+/g, ' ')],
                  selector: rule.selector,
                  styles: styles(n),
                });
        }
      } else if (fallbacks && r instanceof CSSConditionRule && MODERN.test(r.conditionText))
        walk(r.cssRules, conditions);
      else if (r instanceof CSSConditionRule) walk(r.cssRules, [...conditions, r.conditionText.replace(/\s+/g, ' ')]);
      else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, conditions);
    }
  };
  walk(sheet.cssRules, []);
  return out;
}

// As written, not by longhand: a longhand of a shorthand with var() reads as "" until substitution.
const written = (ss: CSSStyleDeclaration[]) =>
  ss.flatMap((s) => s.cssText.split(';').map((d) => d.trim())).filter(Boolean);
const property = (d: string) => d.slice(0, d.indexOf(':'));
/**
 * Our declarations as written; Tailwind's with the last value of each property, as its fallback comes first.
 * cssText already collapses a property written twice, so test/declarations.test.ts checks that in Node.
 */
const declarations = (ss: CSSStyleDeclaration[], system: System) =>
  system === 'ours' ? written(ss) : [...new Map(written(ss).map((d) => [property(d), d])).values()];
const sorted = (xs: Iterable<string>) => [...new Set(xs)].sort();

function parsedSheets() {
  const sheets = Object.fromEntries(
    (Object.keys(systems) as System[]).map((s) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(systems[s]);
      return [s, rulesByClass(sheet, s === 'tailwind')];
    }),
  ) as Record<System, Map<string, Rule[]>>;
  return (system: System, cls: string) => sheets[system].get(`.${CSS.escape(cls)}`) ?? [];
}

describe('parity with Tailwind', () => {
  const variant = /^(\w+):(.+)$/;

  it('the corpus has every class and its variant forms', () => {
    const base = classes.filter((c) => !variant.test(c));
    expect(classes.length).toBe(5 * base.length - base.filter((c) => noBefore.test(c)).length);
  });

  // Chromium computes no ::placeholder style; the others must, or the placeholder check would weaken unseen.
  it('reads ::placeholder where the browser computes it', () => {
    expect(readsPlaceholder).toBe(server.browser !== 'chromium');
  });

  it('sees each system apply a class', () => {
    const e = effects(['p-4', 'shadow-md', 'before:block', 'space-x-4'], 768);
    for (const system of Object.keys(systems) as System[]) {
      const [p, shadow, before, space] = e[system] as Effect[];
      expect(space, system).toMatchObject({ 'first child margin-right': '16px', 'middle child margin-right': '16px' });
      expect(
        Object.keys(space ?? {}).filter((k) => k.startsWith('last child')),
        system,
      ).toEqual([]);
      expect(p?.['padding-top'], system).toBe('16px');
      expect(shadow?.['box-shadow'], system).toMatch(/px/);
      expect(before?.['::before content'], system).toBe('""');
    }
  });

  // hover: and dark: forms cannot be triggered here; the structural test below checks them.
  // The before: forms are the slowest in Chromium, so they run in two halves.
  it.each([
    ['base classes', '', 0],
    ['md: forms', 'md:', 0],
    ['before: forms, first half', 'before:', 1],
    ['before: forms, second half', 'before:', 2],
  ] as const)('matches computed styles at 768px: %s', (_, form, half) => {
    const all = classes.filter((c) => (form ? c.startsWith(form) : !variant.test(c)));
    const mid = Math.ceil(all.length / 2);
    const forms = half === 1 ? all.slice(0, mid) : half === 2 ? all.slice(mid) : all;
    expect(mismatches(forms, 768, true)).toEqual([]);
  });

  it('matches md: forms at 767px, below the breakpoint', () => {
    expect(
      mismatches(
        classes.filter((c) => c.startsWith('md:')),
        767,
        false,
      ),
    ).toEqual([]);
  });

  it('declares the same properties for each class', () => {
    const rulesFor = parsedSheets();
    const props = (system: System, cls: string) =>
      sorted(rulesFor(system, cls).flatMap((r) => r.styles.flatMap((s) => [...s]).filter((p) => !p.startsWith('--'))));
    const problems = classes.flatMap((cls) => {
      const [o, t] = [props('ours', cls), props('tailwind', cls)];
      return JSON.stringify(o) === JSON.stringify(t) ? [] : [`${cls}: ours ${o.join(' ')}, tailwind ${t.join(' ')}`];
    });
    expect(problems).toEqual([]);
  });

  it('puts each variant form under the same conditions and selector, with exactly its base declarations', () => {
    const rulesFor = parsedSheets();
    const problems: string[] = [];
    for (const cls of classes) {
      const m = variant.exec(cls);
      if (!m) continue;
      const [o, t] = [rulesFor('ours', cls), rulesFor('tailwind', cls)];
      const shape = (rs: typeof o) => rs.map((r) => [...r.conditions, r.selector].join(' | '));
      if (JSON.stringify(shape(o)) !== JSON.stringify(shape(t)))
        problems.push(`${cls}: ours ${shape(o).join(', ') || '(none)'}, tailwind ${shape(t).join(', ') || '(none)'}`);
      for (const [system, rules] of [
        ['ours', o],
        ['tailwind', t],
      ] as const) {
        const base = sorted(rulesFor(system, m[2] as string).flatMap((r) => declarations(r.styles, system)));
        // before: adds only `content`, so the pseudo-element exists; a class's own content (content-none) stays
        const has = sorted(
          rules
            .flatMap((r) => declarations(r.styles, system))
            .filter((d) => m[1] !== 'before' || !d.startsWith('content:') || base.includes(d)),
        );
        if (JSON.stringify(base) !== JSON.stringify(has))
          problems.push(`${cls} (${system}): ${has.join('; ')} instead of ${base.join('; ')}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
