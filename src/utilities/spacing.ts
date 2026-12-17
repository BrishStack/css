import type { Registry } from '../registry.js';
import { lengths, SAMPLE } from './values.js';

const SIDES = {
  '': '',
  x: '-inline',
  y: '-block',
  t: '-top',
  r: '-right',
  b: '-bottom',
  l: '-left',
  s: '-inline-start',
  e: '-inline-end',
  bs: '-block-start',
  be: '-block-end',
};
const roots = (prefix: string, prop: string) =>
  Object.fromEntries(Object.entries(SIDES).map(([s, suffix]) => [prefix + s, [prop + suffix]]));

export function spacing(r: Registry): void {
  lengths(r, roots('p', 'padding'), { keywords: { px: '1px' } }, SAMPLE);
  lengths(r, roots('m', 'margin'), { keywords: { px: '1px', auto: 'auto' }, negative: true }, [...SAMPLE, 'auto']);
  lengths(r, roots('scroll-p', 'scroll-padding'), { keywords: { px: '1px' } }, SAMPLE);
  lengths(r, roots('scroll-m', 'scroll-margin'), { keywords: { px: '1px' }, negative: true }, SAMPLE);
}
