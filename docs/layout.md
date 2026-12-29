# Layout

Where things stand. Nearly every page is made of four moves: a row, a column, a grid, and one thing in the middle.

## A row

`flex` puts things side by side, `gap-3` puts space between them, and `items-center` brings them to one height:

```tsx live
export default () => (
  <div class="flex w-full max-w-sm items-center gap-3 rounded-lg border border-line p-4">
    <span class="avatar">D</span>
    <div class="min-w-0 flex-1">
      <p class="truncate font-medium">Darjeeling, the first harvest of the year</p>
      <p class="text-sm text-quiet">12 left</p>
    </div>
    <button type="button" class="btn btn-sm">
      Order
    </button>
  </div>
);
```

- `flex-1` takes the space that is left.
- `min-w-0` lets that part get smaller than its text. Without it a long word pushes the button out of the box. It is the most forgotten class there is.
- `shrink-0` on a part keeps its size, whatever happens beside it.

| You want | Write |
| --- | --- |
| the last one at the far end | `ms-auto` on it |
| all of them spread out | `justify-between` on the row |
| them in the middle | `justify-center` |
| a new line when there is no room | `flex-wrap` |

## A column

`grid gap-4` puts things below each other with the same space between them. No margins, and nothing to take away from the last one:

```tsx live height=250
export default () => (
  <form class="grid w-full max-w-xs gap-4">
    <label class="label grid gap-1.5">
      Name
      <input class="input" autocomplete="name" />
    </label>
    <label class="label grid gap-1.5">
      Email
      <input class="input" type="email" autocomplete="email" />
    </label>
    <button type="button" class="btn btn-primary">
      Send
    </button>
  </form>
);
```

## A grid

As many columns as fit, each at least 9rem wide. It needs no widths of the window:

```tsx live=frame height=300
const teas = ['Assam', 'Darjeeling', 'Nilgiri', 'Sencha', 'Oolong', 'Keemun'];

export default () => (
  <ul class="grid w-full grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
    {teas.map((tea) => (
      <li class="rounded-lg border border-line p-4">{tea}</li>
    ))}
  </ul>
);
```

When you want to count them yourself, write `grid-cols-3`. `col-span-2` makes one as wide as two.

A page with a part of a fixed width beside one that takes the rest:

```tsx live
export default () => (
  <div class="grid w-full grid-cols-[8rem_1fr] gap-4">
    <nav class="rounded-lg bg-soft p-4">Menu</nav>
    <div class="min-w-0 rounded-lg border border-line p-4">The page</div>
  </div>
);
```

In brackets, `_` stands for a space.

## In the middle

`grid place-items-center` on the box, and a height for it:

```tsx live height=220
export default () => (
  <div class="grid h-40 w-full place-items-center rounded-lg bg-soft">
    <p class="rounded-md bg-surface px-4 py-2 shadow-sm">In the middle</p>
  </div>
);
```

For a whole window use `min-h-dvh`. It counts the bars of a phone, which `min-h-screen` does not. To bring only a box to the middle of a page, from left to right: `mx-auto max-w-3xl`.

## Stay at the top

`sticky top-0` keeps a part in view while the rest moves under it. Scroll this one:

```tsx live height=280
export default () => (
  <div class="h-56 w-full overflow-y-auto rounded-lg border border-line" tabindex="0" role="region" aria-label="Orders">
    <header class="sticky top-0 z-10 border-b border-line bg-surface px-4 py-3 font-medium">Orders</header>
    <ul class="divide-y divide-line px-4">
      {Array.from({ length: 12 }, (_, at) => (
        <li class="py-3">Order {at + 1}</li>
      ))}
    </ul>
  </div>
);
```

It does not stay? Then a box around it has `overflow-hidden` or ends too early. It stays only inside the box it is in.

## On top of another

The box gets `relative`, and what lies on it `absolute` with its place:

```tsx live
export default () => (
  <button type="button" class="btn relative">
    Basket
    <span class="absolute -end-2 -top-2 grid size-5 place-items-center rounded-full bg-danger text-xs text-on-danger">
      3
    </span>
  </button>
);
```

`inset-0` covers the whole box. `z-10` and higher say what lies in front.

## Start and end, not left and right

`ms-2`, `pe-4` and `-end-2` follow the direction of the text. In Arabic or Hebrew the page turns around by itself. `ml-2` and `pr-4` are there too, and never turn.

Next: [the same page on a phone and a wide window](widths.md).
