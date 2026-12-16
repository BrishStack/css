import type { Registry } from '../registry.js';
import { keys, lengths, SAMPLE } from './values.js';

const COMMON: Record<string, string> = {
  full: '100%',
  min: 'min-content',
  max: 'max-content',
  fit: 'fit-content',
  px: '1px',
};
for (const u of ['dvw', 'dvh', 'lvw', 'lvh', 'svw', 'svh']) COMMON[u] = `100${u}`;

export function sizing(r: Registry): void {
  const containers = keys('--container');
  const add = (root: string, props: string[], keywords: Record<string, string>, container = false) =>
    lengths(r, { [root]: props }, { keywords: { ...COMMON, ...keywords }, fraction: true, container }, [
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
}
