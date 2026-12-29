# Your own classes

When no class fits: write a value in brackets, or give a name to what you use often.

## Once: brackets

```html
<div class="top-[117px] grid-cols-[1fr_20rem] bg-[#0a6b4f] [mask-type:luminance]">…</div>
```

`_` stands for a space. A value from CSS goes in round brackets: `bg-(--shade)`.

## Often: a class

```css src/app.css
@import "@brishstack/css";

@utilities {
  .content-auto {
    content-visibility: auto;
  }
}
@components {
  .ticket {
    padding: calc(var(--spacing) * 4);
    border: 1px dashed var(--color-edge);
    &:hover {
      border-color: var(--color-ink);
    }
  }
}
```

Only those that you use are written. A class in `@utilities` works with every [variant](variants.md), such as `lg:content-auto`. One in `@components` stands alone, so give it its states inside, as here.

| | For | Who wins |
| --- | --- | --- |
| `@utilities` | one thing, such as `content-auto` | the same as `p-4` and the like |
| `@components` | a part made of several | any class beside it: `ticket p-8` |
| `@base` | elements, and all other rules | everything else |

A rule in `@components` is one class, with `&:hover`, `&:focus`, `&.is-open` and the like in it. Put rules such as `.ticket th` in `@base`. A rule that does not fit is left out, and you get a warning.

## In JavaScript

`bx` joins classes. When two exclude each other, the last one stays:

```ts
import { bx } from '@brishstack/css/merge';

bx('p-2 px-4', 'p-6'); // 'p-6'
bx('btn', { 'btn-primary': true, hidden: false }); // 'btn btn-primary'
```

`variants` gives names to the looks of a part. TypeScript then knows them:

```ts
import { variants } from '@brishstack/css/merge';

const ticket = variants({
  base: 'card p-4',
  variants: {
    tone: { calm: 'bg-soft', loud: 'bg-primary text-on-primary' },
    size: { small: 'p-2 text-sm', large: 'p-8 text-lg' },
  },
  compoundVariants: [{ tone: 'loud', size: 'large', class: 'font-bold' }],
  defaultVariants: { tone: 'calm' },
});

ticket({ tone: 'loud', size: 'large' });
```

## Where classes are looked for

In all files of the project that can hold some. To name the places yourself, or to add a package:

```css src/app.css
@import "@brishstack/css";
@source "./pages";
@source "../node_modules/tea-kit/dist";
```

Write class names out in full. `bg-${colour}-500` is found nowhere, since no file has that name in it. More such cases: [when a class does nothing](not-working.md).
