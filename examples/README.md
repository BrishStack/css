# Examples

Every folder is a **pure HTML** multi-page website built with `@brishstack/css` — zero `serve.mjs` scripts and zero extra dependencies.

| Example | Category | Mode | Pages |
| --- | --- | --- | --- |
| [portfolio](portfolio/) | Portfolio | `bscss` CLI | `index`, `about`, `case-studies/*`, `blogs/*` |
| [ecommerce](ecommerce/) | E-commerce (**Looma**) | `bscss` CLI | `index`, `shop`, `product`, `cart`, `about` |
| [social](social/) | Social media (**Pulse**) | `bscss` CLI | `index`, `explore`, `notifications`, `messages`, `profile` |
| [business](business/) | Business (**Northwind Advisory**) | `bscss` CLI | `index`, `services`, `case-studies`, `about`, `contact` |
| [news](news/) | News / Editorial (**The Meridian**) | `bscss` CLI | `index`, `article`, `section`, `opinion`, `subscribe` |
| [wedding](wedding/) | Wedding (**Aarav & Maya**) | `bscss` CLI | `index`, `story`, `schedule`, `travel`, `rsvp`, `registry` |
| [landing](landing/) | Marketing landing (**Relay**) | `bscss` CLI | `index`, `features`, `pricing`, `customers`, `contact` |
| [startup](startup/) | Startup (**Kestrel**) | `bscss` CLI | `index`, `product`, `docs`, `changelog`, `pricing` |
| [wiki](wiki/) | Wiki / Docs (**Field Manual**) | Pure HTML + Runtime | `index`, `getting-started`, `guides`, `reference`, `faq` |
| [directory](directory/) | Directory (**Indie Index**) | Pure HTML + Runtime | `index`, `tool`, `categories`, `submit` |
| [search](search/) | Search engine (**Findr**) | Pure HTML + Runtime | `index`, `results`, `settings`, `about` |

## Running an example

Build the root package once first (until `@brishstack/css` is published on npm):

```sh
cd css && npm run build
```

### Pure HTML + `bscss` CLI examples (`portfolio`, `ecommerce`, `social`, `business`, `news`, `wedding`, `landing`, `startup`)

```sh
cd css/examples/ecommerce
npm run build   # compiles styles/main.css -> dist/main.css via bscss
npm run watch   # rebuilds whenever files change
```

Then open `index.html` directly or serve with any static server (e.g. VS Code Live Server, `python3 -m http.server 2747`, or Vite).

### Pure HTML + browser runtime examples (`wiki`, `directory`, `search`)

No `package.json`, no build step, and no custom server script. They import `../../dist/runtime.js` directly — serve from `css/` with any static server (e.g. `python3 -m http.server 2747`) and open `http://localhost:2747/examples/wiki/`.
