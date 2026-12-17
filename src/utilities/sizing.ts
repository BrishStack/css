import type { Registry } from '../registry.js';
import { keys, lengths, SAMPLE } from './values.js';

// Logical sizes (inline-*, block-*) take only their own axis's viewport units, so those are kept apart.
const BASE: Record<string, string> = {
  full: '100%',
  min: 'min-content',
  max: 'max-content',
  fit: 'fit-content',
  px: '1px',
};
const VW: Record<string, string> = {};
const VH: Record<string, string> = {};
for (const u of ['svw', 'lvw', 'dvw']) VW[u] = `100${u}`;
for (const u of ['svh', 'lvh', 'dvh']) VH[u] = `100${u}`;
const COMMON = { ...BASE, ...VW, ...VH };

export function sizing(r: Registry): void {
  const containers = keys('--container');
  const add = (root: string, props: string[], keywords: Record<string, string>, container = false, common = COMMON) =>
    lengths(r, { [root]: props }, { keywords: { ...common, ...keywords }, fraction: true, container }, [
      ...SAMPLE,
      '1/2',
      ...Object.keys(keywords),
      ...(container ? containers : []),
    ]);
  add('w', ['width'], { auto: 'auto', screen: '100vw' }, true);
  add('min-w', ['min-width'], { auto: 'auto', screen: '100vw' }, true);
  add('max-w', ['max-width'], { none: 'none', screen: '100vw', prose: '65ch' }, true);
  add('h', ['height'], { auto: 'auto', screen: '100vh', lh: '1lh' });
  add('min-h', ['min-height'], { auto: 'auto', screen: '100vh', lh: '1lh' });
  add('max-h', ['max-height'], { none: 'none', screen: '100vh', lh: '1lh' });
  add('size', ['width', 'height'], { auto: 'auto' });
  add('inline', ['inline-size'], { auto: 'auto', screen: '100vw' }, true, { ...BASE, ...VW });
  add('min-inline', ['min-inline-size'], { auto: 'auto', screen: '100vw' }, true, { ...BASE, ...VW });
  add('max-inline', ['max-inline-size'], { none: 'none', screen: '100vw' }, true, { ...BASE, ...VW });
  add('block', ['block-size'], { auto: 'auto', screen: '100vh', lh: '1lh' }, false, { ...BASE, ...VH });
  add('min-block', ['min-block-size'], { auto: 'auto', screen: '100vh', lh: '1lh' }, false, { ...BASE, ...VH });
  add('max-block', ['max-block-size'], { none: 'none', screen: '100vh', lh: '1lh' }, false, { ...BASE, ...VH });
}
