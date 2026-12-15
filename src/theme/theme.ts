export class Theme {
  readonly #entries: Map<string, string>;
  readonly #used = new Set<string>();

  constructor(entries: Iterable<[string, string]>) {
    this.#entries = new Map(entries);
  }

  get(name: string): string | undefined {
    return this.#entries.get(name);
  }

  resolve(namespaces: readonly string[], key: string): string | undefined {
    const name = this.#find(namespaces, key);
    if (name === undefined) return undefined;
    this.#used.add(name);
    return `var(${name})`;
  }

  resolveValue(namespaces: readonly string[], key: string): string | undefined {
    const name = this.#find(namespaces, key);
    return name === undefined ? undefined : this.#entries.get(name);
  }

  markUsed(name: string): void {
    if (this.#entries.has(name)) this.#used.add(name);
  }

  used(): [string, string][] {
    const out: [string, string][] = [];
    for (const [name, value] of this.#entries) if (this.#used.has(name)) out.push([name, value]);
    return out;
  }

  extend(entries: Iterable<[string, string]>): Theme {
    return new Theme([...this.#entries, ...entries]);
  }

  #find(namespaces: readonly string[], key: string): string | undefined {
    for (const ns of namespaces) {
      const name = `${ns}-${key}`;
      if (this.#entries.has(name)) return name;
    }
  }
}
