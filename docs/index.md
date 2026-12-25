# Styling with classes

`@brishstack/css` styles a page with classes. It has the class names of Tailwind, ready classes such as `btn` and `card`, and writes only the CSS that your files use.

```tsx live
export default () => (
  <article class="card w-full max-w-xs p-5">
    <h2 class="text-lg font-semibold">Darjeeling</h2>
    <p class="mt-1 text-quiet">Light, from the first harvest.</p>
    <button type="button" class="btn btn-primary mt-4">
      Add to the basket
    </button>
  </article>
);
```

It is not on npm yet. The [README](../README.md) says what is ready.

## With Vite

```ts vite.config.ts
import { brishstackCss } from '@brishstack/css/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [brishstackCss()] });
```

```css src/app.css
@import "@brishstack/css";
```

Import `app.css` in your app, and use the classes. The plugin finds them in the files of your project.

## Without a bundler

```sh
npx bscss build src/app.css -o out.css
npx bscss build src/app.css -o out.css --watch
```

To style a page with no build at all, in the browser, see `startRuntime` in the [README](../README.md#authoring--runtime-notes).

## Colours and other values

Set values in `@theme`, next to the import:

```css src/app.css
@import "@brishstack/css";

@theme {
  --color-brand: #0a6b4f;
  --radius-control: 6px;
}
@theme dark {
  --color-brand: #7fd8b8;
}
```

The second block is for dark mode. It counts below an element with `class="dark"`. For those whose device is dark, write the same in `@theme (prefers-color-scheme: dark)`.

`--color-brand` gives `bg-brand`, `text-brand` and all others that take a colour. The ready classes read `--radius-control`, `--color-primary` and the like, so a few values change all of them.

Tailwind's own colours, such as `bg-blue-500`, come with one more import:

```css src/app.css
@import "@brishstack/css";
@import "@brishstack/css/presets/tailwind-colors.css";
```

## Classes that exclude each other

`bx` joins classes, and the last one wins:

```ts
import { bx } from '@brishstack/css/merge';

bx('p-2 px-4', 'p-6'); // 'p-6'
bx('btn', { 'btn-primary': true, hidden: false }); // 'btn btn-primary'
```

`variants` names the looks of a component:

```ts
import { variants } from '@brishstack/css/merge';

const button = variants({
  base: 'btn',
  variants: { intent: { main: 'btn-primary', quiet: 'btn-ghost' } },
  defaultVariants: { intent: 'main' },
});

button({ intent: 'quiet' }); // 'btn btn-ghost'
```

Classes from people you do not know, such as in a CMS: see [safety](safety.md).
