# Examples

Every folder is a **standalone, zero-dependency** multi-page website built with `@brishstack/css`. Each example ships its own `serve.mjs` and requires no `npm install`.

All examples default to port **`2747`** (`PORT=xxxx` to override).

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
| [wiki](wiki/) | Wiki / Docs (**Field Manual**) | No-build runtime | `index`, `getting-started`, `guides`, `reference`, `faq` |
| [directory](directory/) | Directory (**Indie Index**) | No-build runtime | `index`, `tool`, `categories`, `submit` |
| [search](search/) | Search engine (**Findr**) | No-build runtime | `index`, `results`, `settings`, `about` |

## Running an example

Build the root package once first (until `@brishstack/css` is published on npm):

```sh
cd css && npm run build
```

### `bscss` CLI examples (`portfolio`, `ecommerce`, `social`, `business`, `news`, `wedding`, `landing`, `startup`)

```sh
cd css/examples/ecommerce
npm run build   # compiles styles/main.css -> dist/main.css via bscss
npm start       # serves http://localhost:2747/
npm run watch   # rebuilds whenever files change
```

### No-build runtime examples (`wiki`, `directory`, `search`)

```sh
cd css/examples/wiki
npm start       # serves http://localhost:2747/ with /@brishstack/css/* runtime
```
