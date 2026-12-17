/**
 * Tailwind v4's property order, cut to the properties we write (its `--tw-*` names
 * renamed): shorthands before their longhands, so `p-4 px-2` lets `px-2` win.
 */
const PROPERTY_ORDER = [
  'visibility',
  'position',
  'inset',
  'inset-inline',
  'inset-block',
  'inset-inline-start',
  'inset-inline-end',
  'inset-block-start',
  'inset-block-end',
  'top',
  'right',
  'bottom',
  'left',
  'isolation',
  'z-index',
  'order',
  'grid-column',
  'grid-column-start',
  'grid-column-end',
  'grid-row',
  'grid-row-start',
  'grid-row-end',
  'float',
  'clear',
  '--bs-container-component',
  'margin',
  'margin-inline',
  'margin-block',
  'margin-inline-start',
  'margin-inline-end',
  'margin-block-start',
  'margin-block-end',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'box-sizing',
  'display',
  'aspect-ratio',
  'height',
  'max-height',
  'min-height',
  'width',
  'max-width',
  'min-width',
  'flex',
  'flex-shrink',
  'flex-grow',
  'flex-basis',
  'table-layout',
  'border-collapse',
  'border-spacing',
  'scroll-snap-type',
  '--bs-scroll-snap-strictness',
  'scroll-snap-align',
  'scroll-snap-stop',
  'scroll-margin',
  'scroll-margin-inline',
  'scroll-margin-block',
  'scroll-margin-inline-start',
  'scroll-margin-inline-end',
  'scroll-margin-block-start',
  'scroll-margin-block-end',
  'scroll-margin-top',
  'scroll-margin-right',
  'scroll-margin-bottom',
  'scroll-margin-left',
  'scroll-padding',
  'scroll-padding-inline',
  'scroll-padding-block',
  'scroll-padding-inline-start',
  'scroll-padding-inline-end',
  'scroll-padding-block-start',
  'scroll-padding-block-end',
  'scroll-padding-top',
  'scroll-padding-right',
  'scroll-padding-bottom',
  'scroll-padding-left',
  'columns',
  'break-before',
  'break-inside',
  'break-after',
  'grid-auto-columns',
  'grid-auto-flow',
  'grid-auto-rows',
  'grid-template-columns',
  'grid-template-rows',
  'flex-direction',
  'flex-wrap',
  'place-content',
  'place-items',
  'align-content',
  'align-items',
  'justify-content',
  'justify-items',
  'gap',
  'column-gap',
  'row-gap',
  '--bs-space-x-reverse',
  '--bs-space-y-reverse',
  'divide-x-width',
  'divide-y-width',
  '--bs-divide-y-reverse',
  'divide-style',
  'divide-color',
  'place-self',
  'align-self',
  'justify-self',
  'overflow',
  'overflow-x',
  'overflow-y',
  'overscroll-behavior',
  'overscroll-behavior-x',
  'overscroll-behavior-y',
  'border-radius',
  'border-start-start-radius',
  'border-start-end-radius',
  'border-end-end-radius',
  'border-end-start-radius',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'border-width',
  'border-inline-width',
  'border-block-width',
  'border-inline-start-width',
  'border-inline-end-width',
  'border-block-start-width',
  'border-block-end-width',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-style',
  'border-inline-style',
  'border-block-style',
  'border-inline-start-style',
  'border-inline-end-style',
  'border-block-start-style',
  'border-block-end-style',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-color',
  'border-inline-color',
  'border-block-color',
  'border-inline-start-color',
  'border-inline-end-color',
  'border-block-start-color',
  'border-block-end-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'background-color',
  'background-image',
  '--bs-gradient-position',
  '--bs-gradient-stops',
  '--bs-gradient-via-stops',
  '--bs-gradient-from',
  '--bs-gradient-from-position',
  '--bs-gradient-via',
  '--bs-gradient-via-position',
  '--bs-gradient-to',
  '--bs-gradient-to-position',
  'box-decoration-break',
  'background-size',
  'background-attachment',
  'background-clip',
  'background-position',
  'background-repeat',
  'background-origin',
  'fill',
  'stroke',
  'stroke-width',
  'object-fit',
  'object-position',
  'padding',
  'padding-inline',
  'padding-block',
  'padding-inline-start',
  'padding-inline-end',
  'padding-block-start',
  'padding-block-end',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'text-align',
  'font-family',
  'font-size',
  'line-height',
  'font-weight',
  'letter-spacing',
  'overflow-wrap',
  'word-break',
  'text-overflow',
  'white-space',
  'color',
  'text-transform',
  'font-style',
  'font-stretch',
  'text-decoration-line',
  'text-decoration-color',
  'placeholder-color',
  'caret-color',
  'accent-color',
  'opacity',
  'box-shadow',
  '--bs-shadow',
  '--bs-shadow-color',
  '--bs-ring-shadow',
  '--bs-ring-color',
  '--bs-inset-shadow',
  '--bs-inset-shadow-color',
  '--bs-inset-ring-shadow',
  '--bs-inset-ring-color',
  '--bs-ring-offset-width',
  '--bs-ring-offset-color',
  'outline',
  'outline-width',
  'outline-offset',
  'outline-color',
  'content',
];
const INDEX = new Map(PROPERTY_ORDER.map((p, i) => [p, i]));

export interface SortKey {
  raw: string;
  /** OR of `1n << order(variant)` over the class's variants. */
  variants: bigint;
  /** Every declared property, custom properties and a variant's `content` included; `''` counts but does not sort. */
  properties: string[];
}

interface Key extends SortKey {
  order: number[];
}

/** Tailwind's sort key: the sorted, distinct indexes of the listed properties. */
export const sortKey = <T extends SortKey>(k: T): T & Key => {
  const order = new Set<number>();
  for (const p of k.properties) {
    const i = INDEX.get(p);
    if (i !== undefined) order.add(i);
  }
  return { ...k, order: [...order].sort((a, b) => a - b) };
};

/** Tailwind's name order: runs of digits compare as numbers. */
function natural(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const ca = a.charCodeAt(i);
    const cb = b.charCodeAt(i);
    if (ca >= 48 && ca <= 57 && cb >= 48 && cb <= 57) {
      const da = /^\d+/.exec(a.slice(i))?.[0] as string;
      const db = /^\d+/.exec(b.slice(i))?.[0] as string;
      const d = Number(da) - Number(db) || (da < db ? -1 : da > db ? 1 : 0);
      if (d) return d;
      i += da.length - 1; // equal runs have equal length
      continue;
    }
    if (ca !== cb) return ca - cb;
  }
  return a.length - b.length;
}

/** Tailwind 4.3.5's rule order: variant bitmask, property indexes (missing = last), more properties first, name. */
export function compareRules(a: Key, b: Key): number {
  if (a.variants !== b.variants) return a.variants < b.variants ? -1 : 1;
  let i = 0;
  while (i < a.order.length && i < b.order.length && a.order[i] === b.order[i]) i++;
  const d = (a.order[i] ?? Number.POSITIVE_INFINITY) - (b.order[i] ?? Number.POSITIVE_INFINITY);
  return (Number.isNaN(d) ? 0 : d) || b.properties.length - a.properties.length || natural(a.raw, b.raw);
}
