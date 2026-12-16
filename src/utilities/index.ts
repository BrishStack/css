import { Registry } from '../registry.js';
import { borders } from './borders.js';
import { colors } from './color.js';
import { effects } from './effects.js';
import { flexbox } from './flexbox.js';
import { layout } from './layout.js';
import { sizing } from './sizing.js';
import { spacing } from './spacing.js';
import { typography } from './typography.js';

/** A registry with every milestone-1 utility. */
export function createRegistry(): Registry {
  const r = new Registry();
  for (const family of [layout, flexbox, spacing, sizing, typography, colors, borders, effects]) family(r);
  return r;
}
