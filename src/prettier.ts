import { sortClasses } from './tooling.js';

const CLASS_ATTR_RE = /(\b(?:class|className)\s*=\s*)(?:"([^"]*)"|'([^']*)')/g;

/** Sorts every static `class="..."` and `className="..."` attribute in HTML/JSX/Vue/Svelte text. */
export function sortMarkupClasses(source: string): string {
  return source.replace(CLASS_ATTR_RE, (_full, head: string, dq?: string, sq?: string) => {
    const quote = dq !== undefined ? '"' : "'";
    const raw = (dq !== undefined ? dq : sq) as string;
    return `${head}${quote}${sortClasses(raw)}${quote}`;
  });
}

/** Lightweight Prettier-compatible plugin object exposing the class-sorting preprocessor. */
export const prettierPlugin = {
  name: '@brishstack/css/prettier',
  sortClasses,
  sortMarkupClasses,
};
