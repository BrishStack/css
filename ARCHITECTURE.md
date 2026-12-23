# Architecture

How the engine is built and why. For the details of the pipeline, see [docs/engine.md](docs/engine.md); for the safety model, [docs/safety.md](docs/safety.md).

## The idea in one paragraph

You write class names in your markup. `@brishstack/css` reads those names, works out the CSS each one means, and writes only that CSS, in a fixed order, inside four cascade layers. The class names and their meaning are Tailwind's, so people and tools that know Tailwind already know this. What is different is the foundation: the engine treats class names as **untrusted input**, so it can be run on pages whose markup you do not control, and it has no dependencies and runs in a browser as well as in Node.js.

## The pipeline

```
class names ──► parse ──► registry + utilities ──► variants ──► sort ──► emit ──► CSS
                  │              │                    │
 your CSS ──► config (theme, directives, prefix, sources)
```

| Stage | What it does |
| --- | --- |
| `config` | Reads the input stylesheet: `@theme`, `@base`, `@components`, `@utilities`, `@variants`, `@prefix`, `@source`. |
| `parse` | Splits a candidate (`md:hover:-mt-[3px]!`) into variants, root, value, modifier, `!` and `-`. Arbitrary values are validated here. |
| `registry`, `utilities/*` | Maps a root and a value to declarations. One file per utility family, 171 families. |
| `variants` | Wraps a rule in the selector or at-rule of each variant (88 of them) and gives each variant an order. |
| `sort` | Orders the rules the way Tailwind does. |
| `emit` | Prints the rules, minified or not. |

The engine is a pure function: classes and a stylesheet in, CSS and warnings out. The `bscss` command, the Vite plugin and the browser runtime are thin wrappers that decide where the class names come from and where the CSS goes.

## Decisions, and why

### Tailwind's vocabulary, and nothing to relearn

A new utility language would need its own documentation, editor support and habits. We chose to be compatible instead: the same class names, variants and computed styles for the whole of Tailwind 4.3.5, proven by a parity suite that compares real browsers' computed styles for every class. The proof is the point: "compatible" is a claim anyone can check. See [COMPATIBILITY.md](COMPATIBILITY.md).

We are **not** a drop-in for Tailwind's JavaScript: `tailwind.config.js`, `@config`, `@plugin`, `@apply` and `theme()` do not carry over. Configuration is written in CSS, which keeps the engine small and its input a stylesheet.

### Safe by default

Most tools assume the class names are written by you. We do not, because the same markup can come from a CMS, from users, or from an AI. So:

- every class name is escaped before it becomes a selector, so no name can leave its rule;
- arbitrary values and variants are validated, and a hostile one produces nothing and a warning;
- the browser runtime refuses anything that can load a URL unless you allow it, and bounds how many classes and how long a class it will accept;
- the parser runs in linear time on hostile input, and a fuzz test throws 20,000 seeded hostile candidates at it.

This is described, with its limits, in [docs/safety.md](docs/safety.md). It does not protect against untrusted **CSS** (your stylesheet is code) or against HTML injection.

### Four cascade layers

Output is in `bs.base`, `bs.theme`, `bs.components`, `bs.utilities`, declared in that order. Layers make precedence a property of the structure, not of selector weight: a utility beats a component, a component beats the base, and your own unlayered CSS beats all of them. Component classes (`.btn`, `.card`) have plain names because familiar names matter more than avoiding every clash; the layer is what makes that safe.

### Only what is used

The theme layer holds only the variables the classes actually use, followed through `var()` chains. A page that uses three colours does not carry two hundred.

### Flat output

Rules are written without CSS nesting, so the output works on iOS 16.4 and needs no post-processing. Component rules written with `&:hover` are flattened by the engine.

### The same engine everywhere

There are no dependencies and no native code, so the identical engine runs in the `bscss` command, in a Vite plugin, and in the browser (`startRuntime`) for pages with no build step. A native engine would be faster to build with, and could not run in a browser.

### Typed variants and tokens

`variants()` gives a component a typed set of class choices, and `bx()` merges classes so the later conflicting one wins. Theme token names are generated into a `.d.ts`, so a misspelt token is a type error.

## Where things are

| Path | Contents |
| --- | --- |
| `src/` | The engine: `config`, `parse`, `registry`, `variants`, `sort`, `compile`, `emit`, `engine` |
| `src/utilities/` | One file per utility family |
| `src/theme/` | The default theme, the palette and the token types |
| `src/components.ts` | The built-in component classes |
| `src/runtime.ts`, `src/cli.ts`, `src/vite.ts` | The three front ends |
| `src/merge.ts`, `src/tokens.ts`, `src/tooling.ts`, `src/prettier.ts` | `bx` and `variants`, tokens, editor helpers, the Prettier plugin |
| `test/` | Unit, fuzz and order tests; `test/browser/` runs in Chromium, Firefox and WebKit; `test/parity/` holds the Tailwind comparison |
| `bench/` | The build-time and size benchmarks |
| `examples/` | Multi-page example sites for the CLI and the no-build runtime |

## Not a goal

- Being faster than Tailwind. We report timings and where we lose ([BENCHMARKS.md](BENCHMARKS.md)), but we do not compete on them.
- Tailwind's JavaScript configuration and plugin API.
- Styling components with runtime CSS-in-JS. This package produces a stylesheet.
