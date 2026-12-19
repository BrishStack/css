# Examples

Each folder is a standalone project that uses `@brishstack/css`.

| App | Shows |
|---|---|
| [portfolio](portfolio/) | An `abious`-inspired personal portfolio built with unified `@theme`, `@base`, `@components`, `@utilities`, and `@variants` directives, light/dark OKLCH tokens, built-in components, and the `bscss` CLI |

## Running an example

From `css/examples/portfolio`:

```sh
npm run build   # compiles src/app.css -> dist/app.css via bscss
npm start       # serves http://localhost:4173/
npm run watch   # rebuilds dist/app.css whenever files change
```

Until `@brishstack/css` is published on npm, build the root package first (`cd ../.. && npm run build`).
