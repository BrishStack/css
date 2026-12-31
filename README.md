<img src="https://raw.githubusercontent.com/BrishStack/css/main/logo/css-icon.svg" alt="" width="72" height="72">

# @brishstack/css

The utility classes you know from Tailwind, from one small TypeScript engine without dependencies. Safe by default, with or without a build step.

[![npm version](https://img.shields.io/npm/v/@brishstack/css)](https://www.npmjs.com/package/@brishstack/css)
[![Checks](https://github.com/BrishStack/css/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BrishStack/css/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/@brishstack/css)](https://github.com/BrishStack/css/blob/main/LICENSE)

[Documentation](https://css.brishstack.com) · [Get started](https://css.brishstack.com/docs/start) · [All classes](https://css.brishstack.com/docs/classes) · [Coming from Tailwind](https://css.brishstack.com/docs/from-tailwind)

- **The same vocabulary.** All 171 utility families and all 88 variants of Tailwind 4.3.5, compared with it in three browsers.
- **Ready parts.** More than 50 component classes such as `btn`, `card` and `input`, all driven by a few theme values.
- **Its own colours**, 15 colours and 5 greys, light and dark. Tailwind's names and values are one import away.
- **Vite, command line or browser.** The same engine runs in all three.
- **Safe with text of others.** Class names cannot bring in foreign addresses or break out of the stylesheet.
- **Helpful.** An unknown class gets a "did you mean", and there is tooling for editors and Prettier.

## Install

```sh
npm install --save-dev @brishstack/css
```

### With Vite

```ts
// vite.config.ts
import { brishstackCss } from '@brishstack/css/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [brishstackCss()] });
```

```css
/* src/app.css */
@import "@brishstack/css";
```

### Without Vite

```sh
npx bscss build src/app.css -o app.css --content src
```

Or [in the browser](https://css.brishstack.com/docs/in-the-browser), with no build at all.

## Use

```html
<article class="card max-w-xs p-5">
  <h1 class="text-lg font-semibold">Darjeeling</h1>
  <p class="mt-1 text-quiet">Light, from the first harvest.</p>
  <button type="button" class="btn btn-primary mt-4 hover:shadow-md">Add to the basket</button>
</article>
```

Change the look in your own stylesheet:

```css
@theme {
  --color-primary: #7c2d92;
  --radius-control: 1rem;
}
```

## Guides

- [Thinking in classes](https://css.brishstack.com/docs/thinking), [variants](https://css.brishstack.com/docs/variants) and [widths](https://css.brishstack.com/docs/widths)
- [Component classes](https://css.brishstack.com/docs/components), [themes and dark mode](https://css.brishstack.com/docs/themes) and [your own classes](https://css.brishstack.com/docs/own-classes)
- [Frameworks](https://css.brishstack.com/docs/frameworks), [editors](https://css.brishstack.com/docs/editors) and [safety](https://css.brishstack.com/docs/safety)
- [What differs from Tailwind](https://css.brishstack.com/docs/differences), and [when something does not work](https://css.brishstack.com/docs/not-working)

[Benchmarks](https://github.com/BrishStack/css/blob/main/BENCHMARKS.md) says how fast and how large it is beside Tailwind, also where it is slower. [Architecture](https://github.com/BrishStack/css/blob/main/ARCHITECTURE.md) explains how it works inside, and the [examples](https://github.com/BrishStack/css/tree/main/examples) are whole pages.

## Status

Version `0.x`: the API can still change in a minor release, and the [changelog](https://github.com/BrishStack/css/blob/main/CHANGELOG.md) says how. Every change is tested in Chromium, Firefox and WebKit. See [versions](https://github.com/BrishStack/css/blob/main/VERSIONING.md) and [compatibility](https://github.com/BrishStack/css/blob/main/COMPATIBILITY.md).

## Help and contributing

- Questions, problems and ideas: [how to get help](https://github.com/BrishStack/.github/blob/main/SUPPORT.md)
- Security problems: [report them in private](https://github.com/BrishStack/css/blob/main/SECURITY.md)
- Changes: [how to contribute](https://github.com/BrishStack/css/blob/main/CONTRIBUTING.md)

## License

[MIT](https://github.com/BrishStack/css/blob/main/LICENSE)

Tailwind CSS is a trademark of Tailwind Labs Inc. This project is not connected with them.
