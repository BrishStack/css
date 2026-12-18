import type { Declaration } from './registry.js';

/** A rule or at-rule with a block: declarations, nested blocks, or both. */
export interface Block {
  head: string;
  declarations?: Declaration[];
  children?: Block[];
}

const empty = (b: Block): boolean => !b.declarations?.length && !(b.children ?? []).some((c) => !empty(c));

function print(b: Block, minify: boolean, pad: string): string {
  if (minify) {
    const decls = (b.declarations ?? []).map(([p, v]) => `${p}:${v}`).join(';');
    const kids = (b.children ?? []).filter((c) => !empty(c)).map((c) => print(c, true, ''));
    return `${b.head.replace(/,\s+/g, ',')}{${decls}${decls && kids.length ? ';' : ''}${kids.join('')}}`;
  }
  const inner = `${pad}  `;
  const lines = [
    ...(b.declarations ?? []).map(([p, v]) => `${inner}${p}: ${v};`),
    ...(b.children ?? []).filter((c) => !empty(c)).map((c) => print(c, false, inner)),
  ];
  return `${pad}${b.head} {\n${lines.join('\n')}\n${pad}}`;
}

/** Writes `hoisted`, the layer order statement, then each non-empty block; `after` and `rest` follow. */
export function emit(hoisted: string[], layers: Block[], rest: string[], minify: boolean, after: Block[] = []): string {
  const order = layers.map((l) => l.head.replace(/^@layer /, ''));
  const out = [...hoisted, `@layer ${order.join(minify ? ',' : ', ')};`];
  for (const l of layers) if (!empty(l)) out.push(print(l, minify, ''));
  for (const b of after) if (!empty(b)) out.push(print(b, minify, ''));
  // `<\/style` means the same in CSS, and keeps the output safe to inline in a <style> element.
  const css = [...out, ...rest].join(minify ? '' : '\n').replace(/<\/(style)/gi, '<\\/$1');
  return minify ? css : `${css}\n`;
}
