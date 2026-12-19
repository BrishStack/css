# Examples

Each folder is a standalone website built with `@brishstack/css`, mixing build-time (`bscss` CLI), Vite plugin (`@brishstack/css/vite`), and no-build browser runtime (`@brishstack/css/runtime`) setups.

All examples default to port **`2747`** (`PORT=xxxx` to override).

| Example | Category | Mode | Description |
| --- | --- | --- | --- |
| [portfolio](portfolio/) | Portfolio | `bscss` CLI | `abious`-inspired personal portfolio with `@theme`, `@base`, `@components`, `@utilities`, `@variants`, and light/dark OKLCH tokens |
| [ecommerce](ecommerce/) | E-commerce | `bscss` CLI | **Looma** minimal home goods store with category filter and interactive cart drawer |
| [social](social/) | Social media | `bscss` CLI | **Pulse** 3-column social feed with live post composer, like buttons, and dark mode |
| [business](business/) | Business | `bscss` CLI | **Northwind Advisory** corporate consulting site with services, case outcomes, and leadership |
| [news](news/) | News / Editorial | `bscss` CLI | **The Meridian** editorial newsroom layout with front-page lead, briefs, and sections |
| [wedding](wedding/) | Wedding | `bscss` CLI | **Aarav & Maya** wedding invitation, schedule, venue details, and RSVP form |
| [landing](landing/) | Marketing landing | Vite plugin | **Relay** SaaS landing page with features, testimonials, and monthly/annual billing toggle |
| [startup](startup/) | Startup | Vite plugin | **Kestrel** dark-first developer startup site with product preview and waitlist form |
| [wiki](wiki/) | Wiki / Docs | No-build runtime | **Field Manual** documentation and wiki shell with sidebar navigation and callouts |
| [directory](directory/) | Directory | No-build runtime | **Indie Index** curated tool directory with live search and category chips |
| [search](search/) | Search engine | No-build runtime | **Findr** minimal search engine with instant filtering and keyboard-friendly input |

## Running an example

Until `@brishstack/css` is published on npm, build the root package first:

```sh
cd css && npm run build
```

### `bscss` CLI examples (`portfolio`, `ecommerce`, `social`, `business`, `news`, `wedding`)

```sh
cd css/examples/ecommerce
npm run build   # compiles styles/main.css -> dist/main.css via bscss
npm start       # serves http://localhost:2747/
npm run watch   # rebuilds whenever files change (where configured)
```

### Vite plugin examples (`landing`, `startup`)

```sh
cd css/examples/landing
npm install     # installs vite
npm run dev     # starts dev server at http://localhost:2747/
npm run build   # produces a production bundle
```

### No-build runtime examples (`wiki`, `directory`, `search`)

```sh
cd css/examples/wiki
npm start       # serves http://localhost:2747/ with /@brishstack/css/* runtime
```
