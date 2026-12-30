// Tells of a class with a wrong name during a build. Every word of a file may be a class, and most are none, so it tells
// only of what is written in `class="..."` and is nearly the name of one of ours.
import { readFileSync } from 'node:fs';
import { collectFiles } from './files.js';
import { classesIn } from './scan.js';

const STYLES = new Set('.css .scss .sass .less .pcss'.split(' '));

export interface Typos {
  /** Reads the classes of a file, in place of what it had before. */
  read(file: string, text: string): void;
  /**
   * What to tell after a build with these warnings, each name once. A name that a stylesheet in one of the folders has
   * is a class of the app.
   */
  tell(warnings: string[], css: string, folders: Iterable<string>): string[];
}

export function createTypos(): Typos {
  const written = new Map<string, Set<string>>();
  const told = new Set<string>();
  return {
    read(file, text) {
      const names = new Set<string>();
      // Guides show code, also wrong code.
      if (!/\.md$/i.test(file))
        // A page may have a style of its own.
        for (const { name } of classesIn(text)) if (!text.includes(`.${name}`)) names.add(name);
      written.set(file, names);
    },
    tell(warnings, css, folders) {
      const found = warnings.flatMap((warning) => {
        const [, name] = /^Unknown class "(.*)" \(/.exec(warning) ?? [];
        if (!name || told.has(name)) return [];
        const [file] = [...written].find(([, names]) => names.has(name)) ?? [];
        return file ? [{ name, message: `${file}: ${warning}` }] : [];
      });
      if (!found.length) return [];
      const styles = [css];
      for (const folder of folders)
        for (const file of collectFiles(folder, STYLES)) styles.push(readFileSync(file, 'utf8'));
      return found.flatMap(({ name, message }) => {
        if (styles.some((style) => style.includes(`.${name}`))) return [];
        told.add(name);
        return [message];
      });
    },
  };
}
