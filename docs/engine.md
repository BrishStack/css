# The engine

`compile(css, { candidates })` reads a stylesheet, parses each candidate class, builds its rules and writes layered CSS.

## Pipeline

| Module | Job |
|---|---|
| `config.ts` | Reads the input: `@import`, `@theme` (including scoped `@theme dark` / `@theme [selector]`), `@base`, `@components`, `@utilities`, `@variants`, legacy single-item directives, `@prefix`, `@source`, and warnings |
| `theme/*` | The default theme and palette (`colors.ts`; Tailwind's colours are in `tailwind-colors.ts`, added by the preset import), and the `Theme` that tracks which variables are used |
| `parse.ts` | Splits a candidate into variants, root, value, modifier, `!` and `-` |
| `registry.ts`, `utilities/*` | Maps a root and value to declarations; one file per utility family |
| `variants.ts` | Wraps a rule in a selector or at-rule for each variant, and gives each variant an order |
| `sort.ts` | Orders the rules |
| `compile.ts` | Drives the steps above for each candidate, and collects `@property` rules and warnings |
| `emit.ts` | Prints the blocks, minified or not (flat CSS output compatible with iOS 16.4) |
| `cli.ts` | `bscss` CLI (`build`, `list`, `--watch`, `--minify`) with warnings of the config and of misspelt classes printed to `stderr` |
| `typos.ts` | Finds classes with a wrong name in `class="..."`, for the CLI and the Vite plugin |
| `vite.ts` | Vite plugin with HMR (default dev server port `2747`) |
| `runtime.ts` | Safe browser runtime (`adoptedStyleSheets`, `MutationObserver`, `darkMode: 'class' \| 'media'`, URL allow-list) |

## Layers

Output is in four layers, declared first: `bs.base, bs.theme, bs.components, bs.utilities`. `bs.base` holds the preflight plus user `@base` rules, `bs.theme` holds only the variables the classes used plus scoped `@theme` overrides (such as `@theme dark` → `.dark`), `bs.components` holds the 50+ built-in components plus user `@components`/`@component` rules (with nested `&:pseudo` rules flattened for iOS 16.4), and `bs.utilities` holds the utility rules. `@property` rules sit in the base layer; used `@keyframes` (from `KEYFRAMES` in `src/utilities/motion.ts`) are emitted once each at the top level after the layers.

## Sort order

Tailwind 4.3.5's order, in `compareRules` in `src/sort.ts`:

1. The variant bitmask (each variant has a bit, from its order in `variants.ts`).
2. The property indexes: each declared property's position in `PROPERTY_ORDER`, compared in sorted order. A property not in the list sorts last.
3. The number of properties, more first.
4. The class name, with digit runs compared as numbers.

The order of properties is why `p-4 px-2` lets `px-2` win: `padding` comes before `padding-inline`.

## Add a utility

1. Pick the family file in `src/utilities/` (or add one and list it in `createRegistry` in `utilities/index.ts`).
2. Register it. A fixed class: `r.staticUtility('flex-wrap', [['flex-wrap', 'wrap']])`. A class with a value: `r.functionalUtility(root, (c, theme) => declarations | null, options)`. Return `null` for a value you do not accept. Read the value from the theme, not a literal. Options: `negative`, `modifier`, `atProperties` (or a function of the output that names them), `pseudo` for a rule on a pseudo-element (`placeholder-*` targets `::placeholder`), and `children` for a rule on the element's children but the last, with Tailwind's selector written flat: `:where(.space-x-4 > :not(:last-child))`, variants inside on the element (`:where(.hover\:space-x-4:hover > …)`). A declaration whose property starts with `@` opens an at-rule: the declarations after it, up to the next such one, go in a copy of the rule inside it, written right after the rule (`outline-hidden`'s `@media (forced-colors: active)`, `container`'s `@media` per breakpoint). Where Tailwind sorts a rule by another property (its `--tw-sort`), start the declarations with `[SORT, property]`: that declaration is never written.
3. Give `values` in the options, the example values for `registry.list()`. A static utility lists itself.
4. Switch its family on in `ENABLED` (`test/parity/families.ts`), if it is not on yet. The parity and order corpora are Tailwind's own classes in the enabled families, and `test/vocabulary.test.ts` fails until every one of them compiles. A class we leave out goes in `uncompiled` in `test/parity/known.ts`, with a reason. `npm run build && npm run vocabulary` prints the coverage of Tailwind's class list, per family.
5. Add every property it writes to `PROPERTY_ORDER` in `src/sort.ts`, in Tailwind's position: shorthands before their longhands. If you skip this, the class sorts last and `test/order.test.ts` fails: it compiles the whole corpus, under ten variants, with ours and with Tailwind, and allows no order inversion.
6. If it writes a custom property, name it `--bs-*`. Do not reuse a name Bootstrap 5 defines.
7. Add a case to `test/utilities.test.ts`.
8. Run:

| Command | What it proves |
|---|---|
| `npm test` | Unit tests; `test/vocabulary.test.ts`: every Tailwind class of each enabled family compiles; `test/order.test.ts`: the whole corpus in Tailwind's rule order; and `test/bootstrap-names.test.ts`: no `--bs-*` or `data-bs-*` name of ours is one Bootstrap 5 defines |
| `npm run test:browser` | `test/browser/parity.test.ts`: the same computed style as Tailwind in Chromium, Firefox and WebKit. Any difference you must keep goes in `test/parity/known.ts`, with a reason |
| `npm run coverage` | The coverage thresholds |
