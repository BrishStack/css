# Themes and dark mode

A theme is a list of values in your stylesheet. Classes and finished parts read them, so one line changes them everywhere.

```css src/app.css
@import "@brishstack/css";

@theme {
  --color-brand: #0a6b4f;
  --font-title: Georgia, serif;
  --radius-control: 6px;
}
```

Now there are `bg-brand`, `text-brand/50`, `border-brand` and `font-title`, and every button and field has corners of 6 pixels.

## What a value makes

| Name | Makes | Such as |
| --- | --- | --- |
| `--color-*` | all classes that take a colour | `bg-brand`, `ring-brand` |
| `--font-*` | fonts | `font-title` |
| `--text-*` | sizes of text | `text-hero` |
| `--radius-*` | corners | `rounded-soft` |
| `--shadow-*` | shadows | `shadow-lifted` |
| `--breakpoint-*` | the five widths of the window, `sm` to `2xl` | `md:flex` |
| `--container-*` | widths of a box | `max-w-text`, `@text:flex` |
| `--animate-*` | movements | `animate-drift` |
| `--spacing` | the step of all distances, 0.25rem | `p-4` is four of them |

## The colours

Eleven colours have a job. Use these first: they change by themselves between light and dark.

```tsx live height=230
const colours = ['bg-canvas', 'bg-surface', 'bg-soft', 'bg-line', 'bg-edge', 'bg-ink', 'bg-primary', 'bg-danger', 'bg-success', 'bg-warning', 'bg-info'];

export default () => (
  <ul class="grid w-full grid-cols-2 gap-3 text-sm sm:grid-cols-4">
    {colours.map((name) => (
      <li class="flex items-center gap-2">
        <span class={`size-7 shrink-0 rounded-md border border-edge ${name}`} />
        {name.slice(3)}
      </li>
    ))}
  </ul>
);
```

Text on a filled colour is `text-on-danger`, coloured text is `text-danger-text`, and a quiet fill is `bg-danger-soft`. `primary`, `success`, `warning` and `info` have the same three.

Beside these are fifteen colours in eleven steps, from `50` to `950`: chili, clay, mango, turmeric, moss, leaf, jade, lagoon, river, cobalt, dusk, iris, plum, orchid and lotus. The greys are ash, steel, heather, sage and sand.

```tsx live height=330
const names = ['bg-chili-500', 'bg-clay-500', 'bg-mango-500', 'bg-turmeric-500', 'bg-moss-500', 'bg-leaf-500', 'bg-jade-500', 'bg-lagoon-500', 'bg-river-500', 'bg-cobalt-500', 'bg-dusk-500', 'bg-iris-500', 'bg-plum-500', 'bg-orchid-500', 'bg-lotus-500'];

export default () => (
  <ul class="grid w-full grid-cols-3 gap-3 text-sm sm:grid-cols-5">
    {names.map((name) => (
      <li>
        <span class={`block h-12 rounded-md rounded-ee-none ${name}`} />
        {name.slice(3, -4)}
      </li>
    ))}
  </ul>
);
```

## Dark

By itself, `dark:` follows the device of the reader:

```html
<p class="bg-white text-black dark:bg-black dark:text-white">Tea</p>
```

With the colours that have a job you rarely need it. Give them other values for dark:

```css src/app.css
@theme dark {
  --color-brand: #7fd8b8;
}
@theme (prefers-color-scheme: dark) {
  --color-brand: #7fd8b8;
}
```

The first block counts below an element with `class="dark"`, the second for readers whose device is dark. Write both when your page has a switch. `class="light"` on a part of the page gives it the light values back.

To let `dark:` follow a class instead of the device:

```css src/app.css
@variants {
  dark (&:where(.dark, .dark *));
}
```

## One part of the page

A theme can belong to any selector:

```css src/app.css
@theme [data-shop="tea"] {
  --color-primary: #0a6b4f;
}
```

## Take a value in your own CSS

Every value is a CSS variable: `border-color: var(--color-line)`. In JavaScript, `tokenVar('--color-line')` gives the same text, and TypeScript knows the names.
