# Safety & Threat Model

`@brishstack/css` is built to be safe by default when styling markup you do not fully control (CMS pages, user-generated content, and AI-generated HTML).

## Controls

### 1. Escaped selectors
Every class name passes through `escapeClass()` before reaching CSS output. Characters such as `{`, `}`, `;`, `:`, `/`, `[`, `]`, quotes, and whitespace are escaped so no class name can break out of its selector rule.

### 2. Validated arbitrary values and variants
- Arbitrary values (`w-[...]`, `bg-[...]`, `[prop:val]`) are validated by `validArbitrary()` before compilation.
- Bracketed variants (`min-[...]`, `max-[...]`, `@min-[...]`, `@max-[...]`, `nth-[...]`, `aria-[...]`, `data-[...]`, `supports-[...]`) are validated by `SAFE_IDENT`, `SAFE_NTH`, and `SAFE_LENGTH`.
- Unmatched braces, semicolons, quotes, comments (`/* */`), and CSS escape breakouts are rejected.

### 3. URL allow-list (off by default in the runtime)
In `@brishstack/css/runtime`, `isUrlAllowed()` rejects **every** candidate that can load a URL unless the caller explicitly configures `allowedUrls` (a list of allowed prefixes, or a predicate). That covers `url(...)`, `src(...)`, and the quoted strings of `image-set()`, `cross-fade()` and `image()`, which take a URL with no `url(`. A prefix entry matches the URL itself, or a prefix that ends at `/`, `?` or `#`: `https://cdn.example.com` allows `https://cdn.example.com/a.png` but not `https://cdn.example.com.evil.net/a.png`. Even with an allow-list enabled, `javascript:`, `vbscript:`, empty, and malformed expressions are always rejected.

### 4. Bounded memory & linear-time parsing
- `startRuntime()` bounds distinct tracked classes with `maxClasses` (default `4096`) and single token length with `maxClassLength` (default `200`).
- `scanText()` ignores tokens longer than 200 characters and URLs containing `://`.
- `bx()` bounds its internal conflict metadata cache (`4096` entries).
- `test/compile.test.ts` verifies linear growth against hostile candidates: nested brackets, `calc()`, long dash runs, repeated `url(`, and variant chains.
- `test/fuzz.test.ts` runs **20,000 seeded hostile inputs** asserting that no class can escape its declaration block.

### 5. Zero runtime dependencies
`package.json` ships zero `dependencies` and zero native binaries. The core library build (`tsconfig.build.json`) excludes Node-only types (`src/cli.ts` builds separately via `tsconfig.cli.json`).

## Threat model & honest limitations
- **What this protects against:** CSS rule/declaration breakout via hostile class names, unexpected external resource fetches (`url()`) from untrusted classes in the runtime, ReDoS/exponential parser blowups, and unbounded class-cache growth.
- **What this does NOT protect against:** untrusted raw CSS input passed directly into `compile(css, ...)`, `@theme`, `@base`, `@components`, `@utilities`, `@variants`, or unescaped HTML/JS injection (XSS). Always sanitize HTML separately and treat stylesheet source files as trusted code.
- **Invalid `@components` rules:** `@components` accepts single plain class selectors with nested `&:pseudo` rules. Invalid selectors (comma lists, separate `:hover` rules, descendant selectors, nested `@media`) are skipped and reported as warnings on `stderr` by the `bscss` CLI.
- **Runtime `darkMode`:** `startRuntime({ darkMode: 'class' })` only appends `@custom-variant dark (&:where(.dark, .dark *));` into the trusted base stylesheet when no `dark` variant is already declared.
- **Unlayered CSS precedence:** built-in component classes use bare names (`.btn`, `.card`) inside `@layer bs.components`. Unlayered page CSS overrides our layers by design without warnings.

## Reproducing the safety tests

```sh
npm test                    # includes test/fuzz.test.ts (20,000 cases) and hostile-input tests
npm run test:browser        # verifies runtime URL blocking & bounds in Chromium, Firefox, WebKit
```
