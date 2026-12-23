# Versioning and stability

What a version number promises, what counts as the public API, and how things change.

## Semantic versioning

`@brishstack/css` follows [Semantic Versioning 2.0](https://semver.org/) and has its own version number, separate from the [`js` packages](https://github.com/BrishStack/js/blob/main/VERSIONING.md).

## Before 1.0

The first release is `0.1.0`. While the package is on `0.x`:

- a **minor** release (`0.2.0`) may contain breaking changes, and each one is listed in the changelog;
- a **patch** release (`0.1.1`) contains fixes only and never breaks the public API.

Pin an exact version, or a `~` range, while on `0.x`.

The package reaches `1.0.0` when it meets the conditions in [DECISIONS.md](https://github.com/BrishStack/.github/blob/main/DECISIONS.md) (decision 16): written in TypeScript with types checked in CI, passing browser tests in Chromium, Firefox and WebKit, documented on the docs site, and used by BrishCore in production for at least a month.

## From 1.0

| Change | Release |
| --- | --- |
| Bug fix, performance improvement, no API change | patch |
| New utility, variant, component, option or export | minor |
| Removing or renaming a class, directive, option or export; changing a default or documented behaviour | major |

## What the public API is

Public, and covered by the rules above:

- **The entry points**: `@brishstack/css` (`compile`, `createEngine` and the rest of the main export), `/merge` (`bx`, `variants`), `/tokens`, `/runtime` (`startRuntime`, `isUrlAllowed`), `/tooling`, `/prettier`, `/vite`, and the CSS files `/index.css` and `/presets/tailwind-colors.css`. Their TypeScript types.
- **The `bscss` command**: its commands, flags and exit codes.
- **Class names and what they do.** A utility, variant or component class keeps its name and its computed style. Removing a class, or changing what a documented class does, is a breaking change.
- **The CSS directives**: `@import "@brishstack/css"`, `@theme`, `@base`, `@components`, `@utilities`, `@variants`, `@utility`, `@component`, `@custom-variant`, `@prefix` and `@source`, with their documented behaviour.
- **The output layers**: `bs.base`, `bs.theme`, `bs.components`, `bs.utilities`, in that order. The prefix `bs` for names the package defines.
- **The runtime's safety behaviour**: what it refuses by default, and the options that relax it. Making the runtime more permissive by default is a breaking change.

Not public, and free to change in any release:

- **The exact bytes of the generated CSS**: whitespace, the order of declarations inside a rule, how rules are grouped, names of internal custom properties (`--bs-*` helpers). What the CSS does when a browser applies it is stable; its text is not. Cascade order between rules follows [Tailwind's sort order](docs/engine.md) and is tested.
- **Colour values in the default palette** may be retuned in a minor release. The names (`chili-500`) stay. Use the Tailwind colour preset if you need Tailwind's exact values.
- **Warning and error message wording**, and the "did you mean" suggestions.
- **Anything not exported** from an entry point, and anything under `src/` or `dist/` that you reach by a deep import.
- **Benchmark and size figures.**

## Following Tailwind

The compatibility target is **Tailwind CSS 4.3.5**, recorded in [COMPATIBILITY.md](COMPATIBILITY.md).

- Moving the target to a newer Tailwind release that only adds classes is a **minor** release.
- If Tailwind changes what an existing class does and we follow it, the change is listed in the changelog, and is a **minor** release while on `0.x`. After 1.0 it is treated as a breaking change, unless we are fixing a difference that was a bug.
- We do not follow Tailwind changes that we have decided are wrong for a safe-by-default engine; any such difference is listed in COMPATIBILITY.md.

## Deprecation

After 1.0, a feature is removed only through these steps:

1. It is marked deprecated in a **minor** release: the changelog says so, the types carry `@deprecated`, and `bscss` and the runtime report a warning when it is used. The replacement is documented in the same release.
2. It stays working for at least one more minor release.
3. It is removed in the next **major** release, with a migration note.

On `0.x`, a removal can happen in any minor release; it is still listed in the changelog.

## Supported versions

Security fixes are given to the latest `0.x` minor release, and after 1.0 to the latest minor release of the current and of the previous major version. See [SECURITY.md](SECURITY.md). Other fixes go into the next release of the current line; there are no long-term-support branches.

## Changelogs and releases

- Every pull request that affects users adds a [changeset](https://github.com/changesets/changesets) that chooses the bump and describes the change. The bump rules are in [CONTRIBUTING.md](CONTRIBUTING.md).
- A maintainer runs `npm run version-packages`; the result is committed with a sign-off.
- Releases are published from `main` after CI is green, with npm provenance (apart from each package's first version, which is published by hand), so the package links to the exact commit it was built from. The process is in [docs/releasing.md](docs/releasing.md).
- A version number is never reused, and a published version is not replaced. A bad release is fixed with a new patch release and the old one is marked deprecated on npm.
