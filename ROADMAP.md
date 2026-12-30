# Roadmap

Where this repository is, what comes next, and what we have decided not to do.

This is a plan, not a promise. It has no dates, because dates for a small project are guesses. Order matters more than timing: nothing later starts to count until what is before it is true.

## Where we are

**Nothing is published yet.** `@brishstack/css` is at `0.0.0`. This repository becomes public with the first release.

What exists and is tested:

| Area | State |
| --- | --- |
| Tailwind 4.3.5 vocabulary: 171 utility families, 23,286 classes | Done (100% in the vocabulary report) |
| All 88 Tailwind variants, validated and fuzzed | Done |
| Parity with Tailwind in Chromium, Firefox and WebKit, by computed style | Done, with a short list of documented exceptions |
| Configuration in CSS: `@theme`, `@base`, `@components`, `@utilities`, `@variants`, `@prefix`, `@source` | Done |
| About fifty component classes, `bx()` and typed `variants()`, typed theme tokens | Done |
| `bscss` command, Vite plugin, safe browser runtime | Done |
| Editor helpers (sorting, completions, hover, diagnostics) and a Prettier plugin | Done as a library |
| Build-time and size benchmarks against Tailwind | Done; see [BENCHMARKS.md](BENCHMARKS.md) |

Checks run on every pull request: unit, fuzz and order tests, the parity and runtime suites in three browsers (one runner each), coverage thresholds, an output-size gate against Tailwind, Node.js 22, 24 and 26 with TypeScript 5 and 7. See [COMPATIBILITY.md](COMPATIBILITY.md).

Known gaps in what exists: iOS Safari has not been checked on a device, the Vite plugin is covered by unit tests but not by a build of a real project in CI, and some figures in the README and `bench/README.md` come from earlier benchmark runs.

## Before the first release (0.1.0)

| Item | State |
| --- | --- |
| Policies: governance, versioning, compatibility, security, benchmarks | Written (this repository) |
| Architecture and rationale documented | Written: [ARCHITECTURE.md](ARCHITECTURE.md) |
| A security-focused review of the runtime, the command and the Vite plugin | Done once by the maintainer's side; it found and fixed bugs in URL handling, the Vite plugin, class-name lookups and the `@prefix` syntax. A review by someone outside the project is still wanted |
| Documentation site, built with `@brishstack/press` | Built. It goes online with the release |
| Online playground | Built, as a part of the documentation. It goes online with it |
| A VS Code extension | Built, for all our packages. It is published after the first release |
| A published parity and safety report | Partial: the README and [docs/safety.md](docs/safety.md) hold the evidence; a standalone report does not exist |
| Larger example sites using the CLI and the runtime | Partial: eleven example sites exist |
| Safari on iOS 16.4 checked on a real device or simulator | Not done |
| A way for early users to give feedback | Done: [Help and feedback](https://github.com/BrishStack/.github/blob/main/SUPPORT.md) |
| First publish to npm | Waiting for the items above |

## Toward 1.0

The package becomes `1.0.0` when, as decided in [DECISIONS.md](https://github.com/BrishStack/.github/blob/main/DECISIONS.md) (16):

- it is written in TypeScript, with its types checked in CI;
- it passes browser tests in Chromium, Firefox and WebKit;
- it is documented on the docs site;
- BrishCore, the first application built on it, has run on the published version for at least a month.

The stated measure of success is: BrishCore in production, a public parity and safety report, then adoption by people who use Tailwind today. Between `0.1.0` and `1.0.0`, minor releases may break the API, each break listed in the changelog ([VERSIONING.md](VERSIONING.md)).

## After 1.0

`@brishstack/css` is the styling layer of `@brishstack/ui`, which is built in a repository of its own and waits for its first release. See the [roadmap of all packages](https://github.com/BrishStack/.github/blob/main/ROADMAP.md).

Possible later work, none of it committed: more of Tailwind's less common behaviour, a PostCSS plugin, comparisons with other engines.

## What we are not going to do

- **No `tailwind.config.js`, no plugin API, no `@apply`, no `theme()`.** Configuration is written in CSS. See [COMPATIBILITY.md](COMPATIBILITY.md).
- **No weakening of the safe defaults** to match a Tailwind behaviour. A difference is documented instead.
- **No dependencies, and no native code.** The same engine must run in a browser.
- **No competing on build speed.** We report it, including where we lose.
- **No CommonJS build, and no support for browsers older than the window in COMPATIBILITY.md.**

## How to influence it

Open an issue describing the problem you have, not only the feature you want. A class that differs from Tailwind 4.3.5 in a supported browser, with the browser and a minimal page, is the most useful report there is. Design changes to a public API start as an issue before any code: see [GOVERNANCE.md](GOVERNANCE.md).
