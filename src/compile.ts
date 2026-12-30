import { BASE } from './base.js';
import { builtinComponent, componentNames, IN_MEDIA } from './components.js';
import { declarations, readConfig, scan } from './config.js';
import { type Block, emit } from './emit.js';
import { escapeClass } from './escape.js';
import { parseClass } from './parse.js';
import { AT_PROPERTIES, type Declaration, isAtRule, SORT } from './registry.js';
import { compareRules, type SortKey, sortKey } from './sort.js';
import { defaultTheme } from './theme/defaults.js';
import { tailwindColors } from './theme/tailwind-colors.js';
import { Theme } from './theme/theme.js';
import { createRegistry } from './utilities/index.js';
import { KEYFRAMES } from './utilities/motion.js';
import { createVariants, type Rule } from './variants.js';

export interface CompileCacheEntry {
  entry?: Entry;
  component?: { blocks: Block[]; reads: string[] };
  atProperties?: string[];
  warning?: string;
}

export interface CompileOptions {
  candidates?: Iterable<string>;
  minify?: boolean;
  /** Internal per-candidate cache used by `createEngine()` for fast incremental rebuilds. */
  cache?: Map<string, CompileCacheEntry>;
}

export interface CompileResult {
  css: string;
  classes: string[];
  warnings: string[];
}

const registry = createRegistry();
const variants = createVariants();
const isRoot = (root: string) => registry.isRoot(root);
let knownList: string[] | null = null;

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j] as number;
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j] as number, dp[j - 1] as number);
      prev = tmp;
    }
  }
  return dp[b.length] as number;
}

/** The name nearest to a wrong one, out of `names` or of all of ours. */
export function suggest(raw: string, names?: Iterable<string>): string | null {
  if (raw.length < 4 || !/^[a-z][a-z0-9-]+$/.test(raw)) return null;
  if (!names) knownList ??= [...registry.list(), ...componentNames()];
  const limit = raw.length >= 7 ? 2 : 1;
  let best: string | null = null;
  let bestDist = limit + 1;
  for (const cand of names ?? (knownList as string[])) {
    if (cand[0] !== raw[0] || Math.abs(cand.length - raw.length) > limit) continue;
    const d = editDistance(raw, cand);
    if (d > 0 && d < bestDist) {
      bestDist = d;
      best = cand;
      if (d === 1) break;
    }
  }
  return best;
}
const toBlocks = (css: string): Block[] =>
  scan(css).map((s) =>
    s.prelude.startsWith('@supports') || s.prelude.startsWith('@media')
      ? { head: s.prelude.replace(/\s+/g, ' '), children: toBlocks(s.block ?? '') }
      : { head: s.prelude.replace(/\s+/g, ' '), declarations: declarations(s.block ?? '') },
  );
const PREFLIGHT = toBlocks(BASE);
// Tailwind's test for engines whose @property is missing or ignores initial-value (older Safari and Firefox).
const NO_PROPERTY =
  '@supports ((-webkit-hyphens: none) and (not (margin-trim: block))) or ((-moz-orient: inline) and (not (color:rgb(from red r g b))))';

// Tailwind's `:where(& > :not(:last-child))`, flat.
const CHILDREN = ' > :not(:last-child))';

interface Entry extends SortKey {
  rule: Rule;
}

export function compile(css: string, options: CompileOptions = {}): CompileResult {
  const config = readConfig(css);
  if (!config.imported)
    return {
      css: [...config.hoisted, ...config.rest].map((s) => `${s}\n`).join(''),
      classes: [],
      warnings: config.warnings,
    };
  const theme = new Theme(defaultTheme).extend(config.theme);

  const entries: Entry[] = [];
  const warnings = [...config.warnings];
  const atProperties = new Set<string>();
  const customUtils = config.utilities.length ? new Map(config.utilities) : null;
  const customComponents = config.components.length ? new Map(config.components) : null;
  const componentBlocks: Block[] = [];
  const componentClasses: string[] = [];
  const componentReads: string[] = [];
  const activeVariants = config.variants.length ? createVariants() : variants;
  if (config.variants.length) for (const [n, sel] of config.variants) activeVariants.addCustom(n, sel);
  const checkRoot = customUtils ? (r: string) => customUtils.has(r) || isRoot(r) : isRoot;
  const cache = options.cache;
  const prefix = config.prefix ? `${config.prefix}:` : null;
  for (const raw of new Set(options.candidates ?? [])) {
    if (!raw) continue;
    if (prefix && !raw.startsWith(prefix)) continue;
    const hit = cache?.get(raw);
    if (hit) {
      if (hit.component) {
        componentBlocks.push(...hit.component.blocks);
        componentReads.push(...hit.component.reads);
        componentClasses.push(raw);
      } else if (hit.entry) {
        entries.push(hit.entry);
        if (hit.atProperties) for (const t of hit.atProperties) atProperties.add(t);
      } else if (hit.warning) {
        warnings.push(hit.warning);
      }
      continue;
    }
    const body = prefix ? raw.slice(prefix.length) : raw;
    const customCmp = customComponents?.get(body);
    const builtinCmp = customCmp || customUtils?.has(body) ? undefined : builtinComponent(body);
    if (customCmp || builtinCmp) {
      const rules = customCmp ?? builtinCmp?.rules ?? [];
      const blocks: Block[] = [];
      const cReads: string[] = [];
      for (const cr of rules) {
        blocks.push({
          head: `.${escapeClass(raw)}${cr.suffix ?? ''}`,
          declarations: cr.declarations,
        });
        for (const [, v] of cr.declarations) cReads.push(v);
      }
      const other = builtinCmp && IN_MEDIA[body];
      if (other)
        blocks.push({
          head: `@media ${other.media}`,
          children: [{ head: `.${escapeClass(raw)}${other.suffix ?? ''}`, declarations: other.declarations }],
        });
      componentBlocks.push(...blocks);
      componentReads.push(...cReads);
      componentClasses.push(raw);
      cache?.set(raw, { component: { blocks, reads: cReads } });
      continue;
    }
    const c = parseClass(body, checkRoot);
    const children = !!c && !customUtils?.has(c.root) && registry.children(c);
    const suffix = children ? CHILDREN : c && !customUtils?.has(c.root) ? registry.pseudo(c) : '';
    let rule: Rule | null = c && {
      selector: `.${escapeClass(raw)}`,
      atRules: [],
      declarations: [],
      layer: 'utilities',
      order: [],
    };
    for (const variant of c?.variants ?? []) rule = rule && activeVariants.apply(variant, rule, theme);
    // The utility's own part is innermost. A pseudo-element has no children and no pseudo-element.
    if (rule && suffix)
      rule = rule.element ? null : { ...rule, selector: `${children ? ':where(' : ''}${rule.selector}${suffix}` };
    const customDecls = c && !c.value && !c.negative && !c.modifier ? customUtils?.get(c.root) : undefined;
    const decls =
      c && rule
        ? customDecls
          ? c.important
            ? customDecls.map(([p, v]): Declaration => [p, `${v} !important`])
            : customDecls
          : registry.compile(c, theme)
        : null;
    if (!c || !rule || !decls) {
      let hint = '';
      if (c && rule && registry.compile(c, theme.extend(tailwindColors)))
        hint = ' (a Tailwind colour: add @import "@brishstack/css/presets/tailwind-colors.css";)';
      else {
        // What stands before the class itself, such as `md:` and `hover:`, is a part of the answer.
        const start = body.includes('[') ? 0 : body.lastIndexOf(':') + 1;
        // Not when it is right, and cannot stand after those.
        const near = c && registry.compile(c, theme) ? null : suggest(body.slice(start));
        if (near) hint = ` (did you mean "${prefix ?? ''}${body.slice(0, start)}${near}"?)`;
      }
      const warning = `Unknown class "${raw}"${hint}`;
      warnings.push(warning);
      cache?.set(raw, { warning });
      continue;
    }
    // each at-rule marker opens a copy of the rule holding the declarations up to the next marker
    const ats = decls.flatMap(([p], i) => (isAtRule(p) ? [i] : []));
    rule.nested = ats.map((at, k) => ({
      atRule: decls[at]?.[0] as string,
      declarations: decls.slice(at + 1, ats[k + 1]),
    }));
    rule.declarations = [...rule.declarations, ...decls.slice(0, ats[0])];
    // only a utility's output carries the marker: an arbitrary [--bs-sort:x] is a plain custom property
    const marker = (p: string) => p === SORT && !c.property;
    let sortedBy = false;
    const properties = [...rule.declarations, ...rule.nested.flatMap((n) => n.declarations)].map(([p, v]) => {
      if (sortedBy) return '';
      sortedBy = marker(p);
      return sortedBy ? v : p;
    });
    // before: writes content first; a utility's own (content-none) overrides it, as Tailwind's second one does:
    // only the last is written, though both count in the sort key above, as in Tailwind. Deliberately applied to
    // every rule: a utility writes content at most once, so only a before:/after: rule can hold two today.
    const content = rule.declarations.map(([p]) => p).lastIndexOf('content');
    rule.declarations = rule.declarations.filter(([p], i) => !marker(p) && (p !== 'content' || i === content));
    const ruleAtProps: string[] = [];
    for (const text of registry.atProperties(c, theme)) {
      atProperties.add(text);
      ruleAtProps.push(text);
    }
    for (const name of rule.atProperties ?? []) {
      const text = AT_PROPERTIES[name] as string;
      atProperties.add(text);
      ruleAtProps.push(text);
    }
    let mask = 0n;
    for (const v of c.variants) mask |= 1n << BigInt(activeVariants.order(v));
    const entry: Entry = { raw, variants: mask, properties, rule };
    entries.push(entry);
    cache?.set(raw, { entry, atProperties: ruleAtProps });
  }
  const sorted = entries.map(sortKey).sort(compareRules);

  const used = Object.values(AT_PROPERTIES).filter((t) => atProperties.has(t));
  const registrations = used.flatMap(toBlocks);
  const fallback: Declaration[] = registrations.map((b) => [
    b.head.slice('@property '.length),
    b.declarations?.find(([p]) => p === 'initial-value')?.[1] ?? 'initial',
  ]);
  // Sorted already, so merging only adjacent rules under the same at-rules keeps their order.
  const utilities: Block[] = [];
  let lastKey = '';
  let lastInner: Block[] = [];
  for (const { rule } of sorted) {
    const blocks: Block[] = [{ head: rule.selector, declarations: rule.declarations }];
    // the nested copies follow their rule, under the same at-rules, as Tailwind writes them
    for (const n of rule.nested ?? [])
      blocks.push({ head: n.atRule, children: [{ head: rule.selector, declarations: n.declarations }] });
    const key = rule.atRules.join('\0');
    if (key && key === lastKey) {
      lastInner.push(...blocks);
      continue;
    }
    lastKey = key;
    lastInner = blocks;
    utilities.push(...rule.atRules.reduceRight((children, head) => [{ head, children }], lastInner));
  }
  // The theme variables the output reads: through the preflight, components, the accepted rules, the
  // stylesheet's own rules, and the theme values themselves.
  const reads = [
    ...componentReads,
    ...config.base,
    ...config.rest,
    ...config.themeScopes.flatMap(([, decls]) => decls.map(([, v]) => v)),
    ...[...PREFLIGHT, ...sorted.map((e) => e.rule)].flatMap((b) => (b.declarations ?? []).map(([, v]) => v)),
  ];
  const usedTheme = theme.used(reads.join('\n'));
  const animText = [
    ...sorted.flatMap((e) => e.rule.declarations.filter(([p]) => p === 'animation').map(([, v]) => v)),
    ...componentBlocks.flatMap((b) => (b.declarations ?? []).filter(([p]) => p === 'animation').map(([, v]) => v)),
    ...usedTheme.filter(([p]) => p.startsWith('--animate-')).map(([, v]) => v),
  ].join('\n');
  const keyframes = Object.entries(KEYFRAMES)
    .filter(([name]) => new RegExp(`\\b${name}\\b`).test(animText))
    .map(([, block]) => block);
  const customBase = config.base.length ? config.base.flatMap(toBlocks) : [];
  // What a dark theme changes, `.light` gives back, so a light part of a dark page is light.
  const darkNames = new Set(
    config.themeScopes.flatMap(([head, decls]) =>
      head === '.dark' || head === '(prefers-color-scheme: dark)' ? decls.map(([name]) => name) : [],
    ),
  );
  const light = usedTheme.filter(([name]) => darkNames.has(name));
  const themeBlocks: Block[] = [
    { head: ':root, :host', declarations: usedTheme },
    ...(light.length ? [{ head: '.light', declarations: light }] : []),
    ...config.themeScopes.map(
      ([head, declarations]): Block =>
        head.startsWith('(')
          ? // A media query. The specificity of `.dark`, so the later of the two wins.
            { head: `@media ${head}`, children: [{ head: ':root:where(:not(.light, .dark))', declarations }] }
          : { head, declarations },
    ),
  ];
  const layers: Block[] = [
    {
      head: '@layer bs.base',
      children: [
        ...PREFLIGHT,
        ...customBase,
        ...registrations,
        { head: NO_PROPERTY, children: [{ head: '*, ::before, ::after, ::backdrop', declarations: fallback }] },
      ],
    },
    { head: '@layer bs.theme', children: themeBlocks },
    componentBlocks.length
      ? { head: '@layer bs.components', children: componentBlocks }
      : { head: '@layer bs.components' },
    { head: '@layer bs.utilities', children: utilities },
  ];
  return {
    css: emit(config.hoisted, layers, config.rest, options.minify ?? false, keyframes),
    classes: [...componentClasses, ...sorted.map((e) => e.raw)],
    warnings,
  };
}
