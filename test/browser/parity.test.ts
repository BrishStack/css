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
 * - colour-valued properties, where only the property set must match (our palette is our own),
 *   unless the class's colour is `current`, `inherit`, `transparent`, `black` or `white`;
 * - `box-shadow` and `text-shadow`, compared with their colours removed: same layers, offsets,
 *   blur and spread;
 * - custom properties, whose names differ by design (`--bs-*` and `--tw-*`);
 * - entries in `test/parity/known.ts`, each with its reason.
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
import { known } from '../parity/known.js';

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
  'box-shadow:3px 3px 3px 3px',
  'color:rgb(1, 2, 3)',
  'background-color:rgb(1, 2, 3)',
].join(';');
const altSheet = (layer: string) => `@layer ${layer} { .alt, .alt::before { ${ALT} } }`;
const layers: Record<System, string> = { ours: 'bs.components', tailwind: 'components' };

// Colour classes whose value is not a palette colour: their values are compared too.
const plainColour = /-(?:current|inherit|transparent|black|white)$/;
const isColour = (p: string) => /(^|-)color$/.test(p) || p === 'fill' || p === 'stroke';
const isShadow = (p: string) => p === 'box-shadow' || p === 'text-shadow';
const withoutColours = (v: string) =>
  v
    .replace(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/g, 'C')
    .replace(/\b(?:transparent|currentcolor)\b/gi, 'C');

/** The text of every @property rule in a rule list, at any depth. */
const atProperties = (rules: CSSRuleList): string[] =>
  [...rules].flatMap((r) =>
    r.constructor.name === 'CSSPropertyRule'
      ? [r.cssText]
      : 'cssRules' in r
        ? atProperties((r as CSSGroupingRule).cssRules)
        : [],
  );

/** Renders every class of `list` into one iframe of `width`, once per system, then reads each effect. */
function effects(list: string[], width: number): Record<System, Effect[]> {
  const frame = document.createElement('iframe');
  frame.style.cssText = `border:0;width:${width}px;height:600px`;
  document.body.append(frame);
  const win = frame.contentWindow as Window & typeof globalThis;
  const doc = frame.contentDocument as Document;
  const out = {} as Record<System, Effect[]>;
  try {
    const roots = {} as Record<System, { probes: HTMLElement[][]; plain: HTMLElement[] }>;
    for (const system of Object.keys(systems) as System[]) {
      const host = doc.createElement('div');
      doc.body.append(host);
      const root = host.attachShadow({ mode: 'open' });
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(systems[system]);
      const alt = new win.CSSStyleSheet();
      alt.replaceSync(altSheet(layers[system]));
      root.adoptedStyleSheets = [sheet, alt];
      // Browsers ignore @property in a shadow tree, so register each system's at document level.
      // The names cannot clash: ours are --bs-*, Tailwind's --tw-*.
      const registrations = new win.CSSStyleSheet();
      registrations.replaceSync(atProperties(sheet.cssRules).join('\n'));
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, registrations];
      const probe = (cls: string) => {
        const parent = doc.createElement('div');
        // contain: a containing block for fixed probes too, so no probe depends on where it sits
        parent.style.cssText = 'position:relative;contain:layout;width:200px;height:100px';
        const el = doc.createElement('div');
        el.className = cls;
        parent.append(el);
        root.append(parent);
        return el;
      };
      roots[system] = { plain: [probe(''), probe('alt')], probes: list.map((c) => [probe(c), probe(`alt ${c}`)]) };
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
      const bases = plain.map((el) => [read(el), read(el, '::before')]);
      out[system] = probes.map((els, i) => {
        const effect: Effect = {};
        const diff = (now: string[], was: string[], prefix: string) => {
          for (let j = 0; j < props.length; j++) if (now[j] !== was[j]) effect[prefix + props[j]] = now[j] as string;
        };
        els.forEach((el, k) => {
          const [base, baseBefore] = bases[k] as string[][];
          const prefix = k ? 'alt ' : '';
          diff(read(el), base as string[], prefix);
          if (list[i]?.startsWith('before:')) diff(read(el, '::before'), baseBefore as string[], `${prefix}::before `);
        });
        return effect;
      });
    }
  } finally {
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
    const prop = p.replace(/^(?:alt )?(?:::before )?/, '');
    if (!(p in o) || !(p in t))
      lines.push(`${cls} ${p}: ours ${o[p] ?? '(unchanged)'}, tailwind ${t[p] ?? '(unchanged)'}`);
    else if (isColour(prop) && !plainColour.test(cls)) continue;
    else if (isShadow(prop) ? withoutColours(o[p] as string) !== withoutColours(t[p] as string) : o[p] !== t[p])
      lines.push(`${cls} ${p}: ours ${o[p]}, tailwind ${t[p]}`);
  }
  return lines;
}

function mismatches(list: string[], width: number, expectEffect: boolean): string[] {
  const e = effects(list, width);
  return list.flatMap((cls, i) => {
    const [o, t] = [e.ours[i] as Effect, e.tailwind[i] as Effect];
    const none = expectEffect && !(cls in known) && !Object.keys(o).length && !Object.keys(t).length;
    return [...(none ? [`${cls}: no effect in either system against either baseline`] : []), ...compare(cls, o, t)];
  });
}

type Rule = { conditions: string[]; selector: string; style: CSSStyleDeclaration };

/** Each style rule of a sheet, by its leading class selector, with the at-rule conditions around it (layers left out: their names differ). */
function rulesByClass(sheet: CSSStyleSheet): Map<string, Rule[]> {
  const out = new Map<string, Rule[]>();
  const walk = (rules: CSSRuleList, conditions: string[]) => {
    for (const r of rules) {
      if (r instanceof CSSStyleRule) {
        for (const s of r.selectorText.split(',')) {
          const esc = /^\s*(\.(?:\\[\da-f]{1,6} ?|\\.|[\w-])+)/.exec(s)?.[1];
          if (!esc) continue;
          const rule = { conditions, selector: r.selectorText.replaceAll(esc, '.X'), style: r.style };
          out.set(esc, [...(out.get(esc) ?? []), rule]);
        }
      } else if (r instanceof CSSConditionRule) walk(r.cssRules, [...conditions, r.conditionText.replace(/\s+/g, ' ')]);
      else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, conditions);
    }
  };
  walk(sheet.cssRules, []);
  return out;
}

// As written, not by longhand: a longhand of a shorthand with var() reads as "" until substitution.
const declarations = (s: CSSStyleDeclaration) =>
  s.cssText
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean);
const sorted = (xs: Iterable<string>) => [...new Set(xs)].sort();

function parsedSheets() {
  const sheets = Object.fromEntries(
    (Object.keys(systems) as System[]).map((s) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(systems[s]);
      return [s, rulesByClass(sheet)];
    }),
  ) as Record<System, Map<string, Rule[]>>;
  return (system: System, cls: string) => sheets[system].get(`.${CSS.escape(cls)}`) ?? [];
}

describe('parity with Tailwind', () => {
  const variant = /^(\w+):(.+)$/;

  it('the corpus has every class and its variant forms', () => {
    expect(classes.length).toBe(5 * classes.filter((c) => !variant.test(c)).length);
  });

  it('sees each system apply a class', () => {
    const e = effects(['p-4', 'shadow-md', 'before:block'], 768);
    for (const system of Object.keys(systems) as System[]) {
      const [p, shadow, before] = e[system] as Effect[];
      expect(p?.['padding-top'], system).toBe('16px');
      expect(shadow?.['box-shadow'], system).toMatch(/px/);
      expect(before?.['::before content'], system).toBe('""');
    }
  });

  // hover: and dark: forms cannot be triggered here; the structural test below checks them.
  it.each([
    ['base classes', ''],
    ['md: forms', 'md:'],
    ['before: forms', 'before:'],
  ])(
    'matches computed styles at 768px: %s',
    (_, form) => {
      const forms = classes.filter((c) => (form ? c.startsWith(form) : !variant.test(c)));
      expect(mismatches(forms, 768, true)).toEqual([]);
    },
    60_000,
  ); // shared self-hosted runners: room for a slow machine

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
      sorted(rulesFor(system, cls).flatMap((r) => [...r.style].filter((p) => !p.startsWith('--'))));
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
        const base = sorted(rulesFor(system, m[2] as string).flatMap((r) => declarations(r.style)));
        // before: adds only `content`, so the pseudo-element exists
        const has = sorted(
          rules.flatMap((r) => declarations(r.style)).filter((d) => m[1] !== 'before' || !d.startsWith('content:')),
        );
        if (JSON.stringify(base) !== JSON.stringify(has))
          problems.push(`${cls} (${system}): ${has.join('; ')} instead of ${base.join('; ')}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
