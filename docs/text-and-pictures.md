# Text and pictures

Sizes, long text, text that does not fit, and pictures that keep their place.

## Sizes

```tsx live height=340
const sizes = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl'];

export default () => (
  <ul class="grid w-full gap-2">
    {sizes.map((size) => (
      <li class="flex items-baseline justify-between gap-4">
        <span class={`truncate ${size}`}>A cup of tea</span>
        <code class="shrink-0 text-xs text-quiet">{size}</code>
      </li>
    ))}
  </ul>
);
```

Each brings its height of line with it. `text-lg/7` sets both at once, and `leading-tight` or `leading-relaxed` only the height. They go on to `text-9xl`.

A heading has no look of its own here: `h1` and `p` look the same until you say otherwise. So choose the element for its meaning, and the size for its look.

## Text that is nice to read

```tsx live height=220
export default () => (
  <article class="grid max-w-prose gap-3">
    <h2 class="text-2xl font-semibold text-balance">Why the first harvest of the year tastes lighter than the second</h2>
    <p class="leading-relaxed text-pretty">
      The first leaves grow slowly in the cold. They are small and soft, and give a light cup with the smell of
      flowers. The second harvest comes in summer, and is darker and stronger.
    </p>
  </article>
);
```

- `max-w-prose` stops a line at about 65 letters. Longer ones are hard to follow.
- `text-balance` gives the lines of a title about the same length.
- `text-pretty` leaves no word alone in the last line.

Text that comes from a CMS has elements without classes. Style them from the box around them: `[&_h2]:mt-8 [&_h2]:text-2xl [&_p]:mt-4 [&_a]:underline`. For more than a few, write them in [`@base`](own-classes.md).

## Lists

Lists have no dots, since most lists on a page are menus and cards. For those in a text:

```tsx live
export default () => (
  <ul class="list-disc space-y-1 ps-5 marker:text-quiet">
    <li>Warm the pot.</li>
    <li>One spoon for each cup.</li>
    <li>Wait three minutes.</li>
  </ul>
);
```

`list-decimal` counts. With `ps-5` there is room for the signs.

## Text that does not fit

```tsx live height=300
const long = 'Darjeeling from the first harvest, picked by hand in the last days of March, high up where the nights are still cold.';

export default () => (
  <div class="grid w-full max-w-xs gap-4">
    <p class="truncate rounded-md bg-soft p-3">{long}</p>
    <p class="rounded-md bg-soft p-3">
      <span class="line-clamp-2">{long}</span>
    </p>
    <p class="rounded-md bg-soft p-3 wrap-anywhere">https://tea.example/harvest/2026/march/darjeeling-first-flush-by-hand</p>
  </div>
);
```

| Write | It |
| --- | --- |
| `truncate` | stays on one line and ends with … |
| `line-clamp-2` | ends after two lines |
| `wrap-anywhere` | breaks also inside a long word or address |
| `whitespace-nowrap` | never breaks |

In a row, `truncate` needs `min-w-0` on the part around it: [here is why](layout.md#a-row). What is cut off should be readable somewhere else.

## Numbers below each other

`tabular-nums` makes all digits equally wide, so columns of numbers stand straight:

```tsx live
export default () => (
  <dl class="grid w-full max-w-56 gap-1 tabular-nums">
    {[['Tea', '1,111.10'], ['Cups', '88.95'], ['All', '1,200.05']].map(([name, price]) => (
      <div class="flex justify-between">
        <dt>{name}</dt>
        <dd>{price}</dd>
      </div>
    ))}
  </dl>
);
```

## Pictures

A picture is never wider than its box, and keeps its shape. When all should have the same shape, cut them:

```html
<img class="aspect-4/3 w-full rounded-lg object-cover" src="tea.jpg" alt="Leaves on a wooden table" width="800" height="600" />
```

- `aspect-4/3`, `aspect-video` and `aspect-square` give the box its shape.
- `object-cover` fills it and cuts what is too much. `object-contain` shows the whole picture.
- `object-top` says which part stays. That is good for faces.
- `width` and `height` in the HTML keep the place free, so nothing jumps when the picture comes.

`img` and `svg` stand on a line of their own. For one in a line of text, add `inline`, and `size-[1em]` makes it as high as the letters.
