# From phone to desktop

One page for all widths. Write it for the phone, then say what a wider window changes.

## The phone first

A class without a word before it counts for every width. `md:` means "from 768 pixels on":

```html
<div class="grid gap-4 md:grid-cols-3">…</div>
```

One column on a phone, three from a middle width on. You never write "only on the phone" first and take it back later.

Choose a device above the example. The card stands upright on a phone, and lies down from a tablet on:

```tsx live=frame height=330
export default () => (
  <div class="w-full max-w-2xl">
    <article class="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 md:flex-row md:items-center">
      <div class="h-20 rounded-lg bg-linear-to-br from-jade-300 to-lagoon-600 md:w-28 md:shrink-0" />
      <div class="min-w-0 flex-1">
        <h3 class="font-semibold">Darjeeling</h3>
        <p class="text-sm text-quiet">Light, from the first harvest.</p>
      </div>
      <button type="button" class="btn btn-primary">
        Order
      </button>
    </article>
  </div>
);
```

## The window or the box

| | Asks | Use it for |
| --- | --- | --- |
| `md:flex-row` | how wide is the window? | the page: columns, menus, the space at the sides |
| `@sm:flex-row` | how wide is the box around it? | a part that stands in several places |

For the second, a box around the part needs `@container`. The same card then fits a narrow column and a wide page:

```tsx live height=290
const Card = () => (
  <div class="@container">
    <article class="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 @sm:flex-row @sm:items-center">
      <div class="h-20 rounded-lg bg-linear-to-br from-jade-300 to-lagoon-600 @sm:w-28 @sm:shrink-0" />
      <div class="min-w-0 flex-1">
        <h3 class="font-semibold">Darjeeling</h3>
        <p class="text-sm text-quiet">Light, from the first harvest.</p>
      </div>
      <button type="button" class="btn btn-primary">
        Order
      </button>
    </article>
  </div>
);

export default () => (
  <div class="grid w-full items-start gap-4 sm:grid-cols-[13rem_1fr]">
    <Card />
    <Card />
  </div>
);
```

The names mean other widths there: `md:` is 48rem, `@md:` is 28rem. [Variants](variants.md#widths) has the five of the window.

## What most pages change

```html
<!-- Less space at the sides of a phone -->
<main class="mx-auto max-w-5xl px-4 md:px-8">

<!-- A larger title when there is room -->
<h1 class="text-3xl font-semibold md:text-5xl">

<!-- One column, then two, then four -->
<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

<!-- The list of pages only beside the text when it fits there -->
<aside class="hidden lg:block">

<!-- A button for the menu only when the menu is hidden -->
<button class="btn lg:hidden">Menu</button>
```

What has `hidden` is gone for everybody, also for those who listen to the page. Give them another way to it, such as the button here.

## Often you need no width at all

These do the right thing by themselves:

| Write | It |
| --- | --- |
| `flex flex-wrap gap-2` | starts a new line when there is no room |
| `grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]` | makes as many columns as fit |
| `w-full max-w-sm` | is as wide as there is room, and never wider than 24rem |
| `text-[clamp(1.5rem,5vw,3rem)]` | grows with the window, between two sizes |

## Fingers

A finger needs more room than a pointer: 44 pixels are comfortable. `pointer-coarse:` counts on devices that are touched:

```html
<button class="btn pointer-coarse:min-h-11">Order</button>
```

`hover:` does not count there, so never hide something that can only be seen when pointed at.

## Look at it

Every browser can show a page as a phone would. In Chrome, Edge and Firefox press `F12`, and then the sign with the phone. Look at 320 pixels too. That is also what a reader sees who makes the page four times as large.

And one line has to be in the head of each page, or a phone shows it tiny:

```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
```
