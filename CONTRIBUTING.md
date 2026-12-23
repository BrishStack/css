# Contributing

Thank you for helping. This file covers setup, the scripts, and the rules every change has to meet. The reasoning behind the project's rules is in [DECISIONS.md](https://github.com/BrishStack/.github/blob/main/DECISIONS.md); how decisions are made is in [GOVERNANCE.md](GOVERNANCE.md).

## Before you start

- **Bugs:** open an issue with a minimal reproduction: the class names, the browser and version, and what you expected. A class that differs from Tailwind 4.3.5 in a supported browser is a bug.
- **Security problems:** do **not** open an issue. Follow [SECURITY.md](SECURITY.md).
- **New features or changes to the public API:** open an issue first, so the design is agreed before code is written. See [VERSIONING.md](VERSIONING.md) for what counts as public.
- **Small fixes** (typos, documentation, an obvious bug) can go straight to a pull request.

## Setup

Node.js 22 or later (CI runs 22, 24 and 26).

```sh
git clone <your fork>
cd css
npm ci
npx playwright install chromium firefox webkit   # once, for the browser tests
npm test
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm test` | Unit, fuzz, order, vocabulary and Bootstrap-name tests (Vitest, `node` project). |
| `npm run test:browser` | The parity, runtime, layer and selector tests in Chromium, Firefox and WebKit. The parity run compares about 23,000 classes per browser and takes several minutes; `VITE_PARITY_SAMPLE=10` checks every 10th class. Run one browser with `npx vitest run --project "browser (firefox)"`. |
| `npm run coverage` | The `node` tests with V8 coverage; fails below the thresholds in `vitest.config.ts`. |
| `npm run typecheck` | Type-check the package and the tests. Set `TSC=/path/to/tsc` to use another TypeScript (CI checks 5 and 7). |
| `npm run build` | Compile `src` to `dist/`, and the command-line tool separately. |
| `npm run check:packed` | Install the packed package into an empty project and check it. Build first. |
| `npm run check` | Lint and check formatting with Biome; warnings fail too. `npm run format` writes. |
| `npm run bench` | Build-time and size comparison with Tailwind; writes `bench/results.json`. Build first. |
| `npm run size` | The engine's own size. |
| `npm run vocabulary` | How much of Tailwind's class list compiles, per family. |
| `npm run tokens` | Regenerate the typed theme tokens. |

Before you push, run:

```sh
npm run check && npm test && npm run coverage && npm run typecheck && npm run build
```

and, when you change the engine, `npm run test:browser`.

## Tests first

Write the failing test before the fix or the feature, and see it fail for the reason you expect. A bug fix comes with a test that fails without it. Do not change an existing assertion to make a change pass: if a behaviour really has to change, say so in the pull request.

## Adding or changing a utility

[docs/engine.md](docs/engine.md), "Add a utility", lists the steps: where to register it, the parity corpus, `PROPERTY_ORDER` (insert-only, in Tailwind's position), and the `--bs-*` naming rule. A difference from Tailwind that you must keep goes in `test/parity/known.ts` with its reason. An engine fix is preferred to an entry there.

## Gates

CI fails a pull request when any of these fails:

- **Parity** (`npm run test:browser`): the computed style of every class matches Tailwind 4.3.5 in all three engines.
- **Order** and **vocabulary** (`npm test`): the cascade order of the whole corpus, and every class of each enabled family compiling.
- **Coverage**: statements 98, branches 95, functions 99, lines 98.5 (percent), the thresholds in `vitest.config.ts`.
- **Size**: after minification and gzip, our output for the small and the large benchmark input must not be larger than Tailwind's.
- **Lint and format** (`npm run check`). Mechanical reformatting goes in its own commit.
- **Types and runtimes**: TypeScript 5 and 7, on Node.js 22, 24 and 26, and the packed package installs and runs.
- **Sign-off** (below).

Timings are reported but not gated, because they are noisy.

## Rules for the code

- TypeScript, strict. No `any` in public types.
- **No runtime dependencies**, and no native code. The engine must run in a browser. Build and test tools are fine.
- Names the package defines use the `bs` prefix (`--bs-*`, `data-bs-*`, layers `bs.*`) and must not reuse a name Bootstrap 5 defines; a test checks.
- **Class names are untrusted input.** Anything that turns a class name or an arbitrary value into CSS must go through the existing escaping and validation, and has a hostile-input test. See [docs/safety.md](docs/safety.md).

## Branches and pull requests

Work happens on `dev` or on a branch made from it. `dev` is promoted to `staging`, and `staging` to `main`; a release is made from `main` only. Open pull requests against `dev` unless a maintainer says otherwise.

1. Write the failing test, then the change.
2. **Add a changeset** if the change affects users: `npx changeset`. Choose the bump with the table below, and describe the change for the changelog. Documentation-only and test-only changes do not need one.
3. Sign off every commit.
4. Open the pull request. All checks must pass.

### Version bumps

| Change | Bump |
| --- | --- |
| Bug fix, performance improvement, no API change | patch |
| New utility, variant, component, option or export | minor |
| Removing or renaming a class, directive, option or export; changing a default or documented behaviour | major |

While the package is on `0.x`, a breaking change uses a **minor** bump and must be called out in the changeset.

## Sign-off (DCO)

Every commit must be signed off under the [Developer Certificate of Origin](https://developercertificate.org/):

```sh
git commit -s
```

This adds `Signed-off-by: Your Name <you@example.com>`, matching the commit author. CI checks every commit in a pull request. To sign off commits you already made: `git rebase --signoff <base>`, then `git push --force-with-lease`.

## Releases

Only maintainers release. See [docs/releasing.md](docs/releasing.md).
