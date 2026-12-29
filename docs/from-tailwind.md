# Coming from Tailwind

Your class names stay. Your settings move into CSS, and a few things are not there. This page helps you find out whether that is fine for you, before you start.

`@brishstack/css` is a project of its own. It has no tie to Tailwind Labs.

## What stays

All 171 families of classes of Tailwind CSS 4.3.5 are there, 23,286 classes in all, and all 88 variants. In each run of the tests three browsers show each class in both, and the results must be the same.

So this needs no change:

```html
<a class="group flex items-center gap-3 rounded-lg p-4 hover:bg-black/5 md:p-6">
  <span class="font-medium group-hover:underline">Darjeeling</span>
</a>
```

## The move, in four steps

**1. Change the import.**

```css src/app.css remove=1 add=2,3
@import "tailwindcss";
@import "@brishstack/css";
@import "@brishstack/css/presets/tailwind-colors.css";
```

The second line brings Tailwind's colours, such as `bg-blue-500`, with the same values. Leave it out if you want to use [our palette](themes.md#the-colours).

**2. Change the plugin.**

```ts vite.config.ts
import { brishstackCss } from '@brishstack/css/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [brishstackCss()] });
```

Without Vite, use the command: `npx bscss build src/app.css -o out.css`.

**3. Rename three rules.** `@theme` stays as it is.

| In Tailwind | Here |
| --- | --- |
| `@utility name { … }` | `@utilities { .name { … } }` |
| `@custom-variant name (…)` | `@variants { name (…); }` |
| `@layer components { .name { … } }` | `@components { .name { … } }` |

The first two old forms still work.

**4. Look for names that are not known.** The build leaves them out and says nothing. [A few lines](editors.md#find-mistakes) name each one, with the nearest one that is there.

## What is not there

| You use | Do this |
| --- | --- |
| `tailwind.config.js`, `@config` | write the values in [`@theme`](themes.md) |
| plugins, `@plugin` | write the classes as [your own](own-classes.md). Many are there already as [component classes](components.md) |
| `@apply` | write CSS with the values of the theme: `padding: calc(var(--spacing) * 4)` |
| `theme(…)` | write `var(--color-brand)` |
| the PostCSS plugin | use the command, before or after PostCSS |
| own names in `--breakpoint-*` | change the five that are there, or write `min-[90rem]:` |
| the extension for VS Code | not yet. [Sorting and hints](editors.md) are there as functions |

If your project needs one of these every day, wait, or stay. Nobody gains from half a move.

## Both on one page

To move one part after another, give our classes a prefix. They then never meet those of Tailwind:

```css
@import "@brishstack/css" prefix(bs);
```

Now it is `bs:flex` and `bs:p-4`.
