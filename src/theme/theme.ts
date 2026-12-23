export class Theme {
  readonly #entries: Map<string, string>;

  constructor(entries: Iterable<readonly [string, string]>) {
    this.#entries = new Map(entries);
  }

  get(name: string): string | undefined {
    return this.#entries.get(name);
  }

  resolve(namespaces: readonly string[], key: string): string | undefined {
    const name = this.#find(namespaces, key);
    return name === undefined ? undefined : `var(${name})`;
  }

  resolveValue(namespaces: readonly string[], key: string): string | undefined {
    const name = this.#find(namespaces, key);
    return name === undefined ? undefined : this.#entries.get(name);
  }

  /** The values of a namespace's keys (`--breakpoint` gives each `--breakpoint-*`), nested keys left out. */
  namespace(ns: string): string[] {
    return [...this.#entries].filter(([k]) => k.startsWith(`${ns}-`) && !k.includes('--', 2)).map(([, v]) => v);
  }

  /** The entries `css` reads through var(), and those their values read in turn, in theme order. */
  used(css: string): [string, string][] {
    const used = new Set<string>();
    const queue = [css];
    for (let text = queue.pop(); text !== undefined; text = queue.pop())
      for (const [, name] of text.matchAll(/var\(\s*(--[^\s,)]+)/g)) {
        const value = this.#entries.get(name as string);
        if (value === undefined || used.has(name as string)) continue;
        used.add(name as string);
        queue.push(value);
      }
    return [...this.#entries].filter(([name]) => used.has(name));
  }

  extend(entries: Iterable<readonly [string, string]>): Theme {
    return new Theme([...this.#entries, ...entries]);
  }

  #find(namespaces: readonly string[], key: string): string | undefined {
    for (const ns of namespaces) {
      const name = `${ns}-${key}`;
      if (this.#entries.has(name)) return name;
    }
  }
}
