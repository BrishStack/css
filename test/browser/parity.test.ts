/**
 * Computed-style parity with Tailwind v4, in Chromium, Firefox and WebKit.
 *
 * `test/parity/setup.ts` compiles the corpus (every registry class, plus its `hover:`, `md:`,
 * `dark:` and `before:` forms) with our engine and with Tailwind, in Node. Here each stylesheet
 * is adopted by its own shadow root inside an iframe of a known width, so the two never touch
 * and media queries see a viewport we control.
 *
 * For each class, a probe with the class and a probe without it sit in fixed-size parents; the
 * computed properties that differ between them are that class's effect. Both systems must have
 * the same effect, except:
 * - colour-valued properties, where only the property set must match (our palette is our own);
 * - `box-shadow` and `text-shadow`, compared with their colours removed: same layers, offsets,
 *   blur and spread;
 * - custom properties, whose names differ by design (`--bs-*` and `--tw-*`);
 * - entries in `test/parity/known.ts`, each with its reason.
 *
 * Variants:
 * - `md:` is checked by computation: its effect must match at 768px (inside `width >= 48rem`)
 *   and at 767px (outside it, where both effects must be empty);
 * - `before:` is checked by computation on the `::before` pseudo-element;
 * - `hover:` and `dark:` cannot be triggered from a unit test without extra machinery, so their
 *   effect is empty in both systems here. All four variants are also checked structurally: the
 *   class's rules sit under the same at-rule conditions with the same selector in both sheets,
 *   and each rule carries the base class's declarations, whose effect the computed check covers.
 */
import { describe, expect, inject, it } from 'vitest';
import { known } from '../parity/known.js';

const { ours, tailwind, classes } = inject('parity');
const systems = { ours, tailwind } as const;
type System = keyof typeof systems;
type Effect = Record<string, string>;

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
    const roots = {} as Record<System, { probes: HTMLElement[]; plain: HTMLElement }>;
    for (const system of Object.keys(systems) as System[]) {
      const host = doc.createElement('div');
      doc.body.append(host);
      const root = host.attachShadow({ mode: 'open' });
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(systems[system]);
      root.adoptedStyleSheets = [sheet];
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
      roots[system] = { plain: probe(''), probes: list.map(probe) };
    }
    // Render everything first, then read: one layout for all probes.
    for (const system of Object.keys(roots) as System[]) {
      const { plain, probes } = roots[system];
      const style = win.getComputedStyle(plain);
      const props = [...style].filter((p) => !p.startsWith('--'));
      const read = (el: Element, pseudo?: string) => {
        const s = win.getComputedStyle(el, pseudo);
        return props.map((p) => s.getPropertyValue(p));
      };
      const base = read(plain);
      const baseBefore = read(plain, '::before');
      out[system] = probes.map((el, i) => {
        const effect: Effect = {};
        const diff = (now: string[], was: string[], prefix: string) => {
          for (let j = 0; j < props.length; j++) if (now[j] !== was[j]) effect[prefix + props[j]] = now[j] as string;
        };
        diff(read(el), base, '');
        if (list[i]?.startsWith('before:')) diff(read(el, '::before'), baseBefore, '::before ');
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
    const prop = p.replace(/^::before /, '');
    if (!(p in o) || !(p in t))
      lines.push(`${cls} ${p}: ours ${o[p] ?? '(unchanged)'}, tailwind ${t[p] ?? '(unchanged)'}`);
    else if (isColour(prop)) continue;
    else if (isShadow(prop) ? withoutColours(o[p] as string) !== withoutColours(t[p] as string) : o[p] !== t[p])
      lines.push(`${cls} ${p}: ours ${o[p]}, tailwind ${t[p]}`);
  }
  return lines;
}

function mismatches(list: string[], width: number): string[] {
  const e = effects(list, width);
  return list.flatMap((cls, i) => compare(cls, e.ours[i] as Effect, e.tailwind[i] as Effect));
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

const declarations = (s: CSSStyleDeclaration) => [...s].map((p) => `${p}: ${s.getPropertyValue(p)}`);

describe('parity with Tailwind', () => {
  const variant = /^(\w+):(.+)$/;

  it('the corpus has every class and its variant forms', () => {
    expect(classes.length).toBeGreaterThan(800 * 5);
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

  it('matches computed styles at 768px', () => {
    expect(mismatches(classes, 768)).toEqual([]);
  });

  it('matches md: forms at 767px, below the breakpoint', () => {
    expect(
      mismatches(
        classes.filter((c) => c.startsWith('md:')),
        767,
      ),
    ).toEqual([]);
  });

  it('puts each variant form under the same conditions and selector, with its base declarations', () => {
    const sheets = Object.fromEntries(
      (Object.keys(systems) as System[]).map((s) => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(systems[s]);
        return [s, rulesByClass(sheet)];
      }),
    ) as Record<System, Map<string, Rule[]>>;
    const rulesFor = (system: System, cls: string) => sheets[system].get(`.${CSS.escape(cls)}`) ?? [];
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
        const base = new Set(rulesFor(system, m[2] as string).flatMap((r) => declarations(r.style)));
        const has = new Set(rules.flatMap((r) => declarations(r.style)));
        const missing = [...base].filter((d) => !has.has(d));
        if (missing.length) problems.push(`${cls} (${system}): lacks ${missing.join('; ')}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
