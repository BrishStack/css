import { Registry } from '../registry.js';
import { backgrounds } from './backgrounds.js';
import { borders } from './borders.js';
import { colors } from './color.js';
import { edges } from './edges.js';
import { effects } from './effects.js';
import { filters } from './filters.js';
import { flexbox } from './flexbox.js';
import { grid } from './grid.js';
import { interactivity } from './interactivity.js';
import { layout } from './layout.js';
import { masks } from './masks.js';
import { motion } from './motion.js';
import { sizing } from './sizing.js';
import { spacing } from './spacing.js';
import { typography } from './typography.js';

/** A registry with every utility. */
export function createRegistry(): Registry {
  const r = new Registry();
  for (const family of [
    layout,
    flexbox,
    grid,
    spacing,
    sizing,
    typography,
    colors,
    backgrounds,
    borders,
    edges,
    effects,
    filters,
    interactivity,
    masks,
    motion,
  ])
    family(r);
  return r;
}
