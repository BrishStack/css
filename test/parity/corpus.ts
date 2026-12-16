import { createRegistry } from '../../src/utilities/index.js';

/** The variants whose forms the parity suite checks. */
export const VARIANTS = ['hover', 'md', 'dark', 'before'] as const;

const base = createRegistry().list();

/** Every class the registry lists, then each of them under each variant. */
export const corpus: string[] = [...base, ...VARIANTS.flatMap((v) => base.map((c) => `${v}:${c}`))];
