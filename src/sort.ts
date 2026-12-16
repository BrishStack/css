/**
 * Tailwind v4's property order, cut to the properties milestone 1 writes: shorthands before
 * their longhands, so `p-4 px-2` lets `px-2` win. A property not listed sorts last.
 */
const PROPERTY_ORDER = [
  'visibility',
  'position',
  'inset',
  'inset-inline',
  'inset-block',
  'inset-inline-start',
  'inset-inline-end',
  'top',
  'right',
  'bottom',
  'left',
  'z-index',
  'margin',
  'margin-inline',
  'margin-block',
  'margin-inline-start',
  'margin-inline-end',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'box-sizing',
  'display',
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
  'flex-direction',
  'flex-wrap',
  'align-content',
  'align-items',
  'justify-content',
  'gap',
  'column-gap',
  'row-gap',
  'align-self',
  'overflow',
  'overflow-x',
  'overflow-y',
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
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-style',
  'border-inline-style',
  'border-block-style',
  'border-inline-start-style',
  'border-inline-end-style',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-color',
  'background-color',
  'padding',
  'padding-inline',
  'padding-block',
  'padding-inline-start',
  'padding-inline-end',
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
  'text-overflow',
  'white-space',
  'color',
  'text-transform',
  'font-style',
  'text-decoration-line',
  'opacity',
  'box-shadow',
];
const INDEX = new Map(PROPERTY_ORDER.map((p, i) => [p, i]));

export interface SortKey {
  raw: string;
  /** Variant orders, in the order the class writes them. */
  variants: number[];
  /** The utility's declared properties, custom properties included. */
  properties: string[];
}

export function compareRules(a: SortKey, b: SortKey): number {
  const n = Math.min(a.variants.length, b.variants.length);
  for (let i = 0; i < n; i++) if (a.variants[i] !== b.variants[i]) return (a.variants[i] ?? 0) - (b.variants[i] ?? 0);
  if (a.variants.length !== b.variants.length) return a.variants.length - b.variants.length;
  const pa = a.properties.filter((p) => !p.startsWith('--'));
  const pb = b.properties.filter((p) => !p.startsWith('--'));
  const first = (ps: string[]) => INDEX.get(ps[0] as string) ?? PROPERTY_ORDER.length;
  return first(pa) - first(pb) || pa.length - pb.length || (a.raw < b.raw ? -1 : a.raw > b.raw ? 1 : 0);
}
