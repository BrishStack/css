import { ENABLED, familyOf } from './families.js';
import { noBefore, uncompiled } from './known.js';
import { tailwindClasses } from './tailwind-list.js';

/** The variants whose forms the parity suite checks. */
export const VARIANTS = ['hover', 'md', 'dark', 'before'] as const;

/** Tailwind's own classes in the enabled families, less those we do not compile (`uncompiled`). */
export const base: string[] = tailwindClasses().filter(
  (c) => ENABLED.includes(familyOf(c)) && !uncompiled.some(([re]) => re.test(c)),
);

/** Every base class, then each of them under each variant (but `before:` of `noBefore`). */
export const corpus: string[] = [
  ...base,
  ...VARIANTS.flatMap((v) => base.filter((c) => v !== 'before' || !noBefore.test(c)).map((c) => `${v}:${c}`)),
];
