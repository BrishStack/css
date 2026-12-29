# Component classes

Sixty-three classes give you the usual parts of a page: buttons, fields, cards, tables. They are only CSS, so they need no JavaScript and work in any framework.

```tsx live height=330
export default () => (
  <form class="card w-full max-w-sm gap-4 p-5">
    <label class="label grid gap-1.5">
      Your name
      <input class="input" autocomplete="name" />
    </label>
    <label class="label grid gap-1.5">
      Tea
      <select class="select">
        <option>Darjeeling</option>
        <option>Assam</option>
      </select>
    </label>
    <div class="flex gap-2">
      <button type="button" class="btn btn-primary">Order</button>
      <button type="button" class="btn btn-ghost">Cancel</button>
    </div>
  </form>
);
```

## Buttons

```tsx live height=200
export default () => (
  <div class="flex flex-wrap items-center gap-2">
    <button type="button" class="btn btn-primary">Primary</button>
    <button type="button" class="btn btn-secondary">Secondary</button>
    <button type="button" class="btn btn-outline">Outline</button>
    <button type="button" class="btn btn-ghost">Ghost</button>
    <button type="button" class="btn btn-danger">Delete</button>
    <button type="button" class="btn btn-primary btn-sm">Small</button>
    <button type="button" class="btn btn-primary btn-lg">Large</button>
    <button type="button" class="btn" disabled>Not now</button>
  </div>
);
```

`btn-block` makes one as wide as its place. The class works on a link too.

## Messages and small signs

```tsx live height=300
export default () => (
  <div class="grid w-full max-w-md gap-3">
    <p class="alert alert-success">Your order is on its way.</p>
    <p class="alert alert-danger">The card was refused. Try another one.</p>
    <div class="flex flex-wrap items-center gap-2">
      <span class="badge badge-primary">New</span>
      <span class="badge badge-warning">Few left</span>
      <span class="badge badge-outline">Organic</span>
      <span class="tag">Green</span>
      <kbd class="kbd">Esc</kbd>
      <span class="spinner" />
    </div>
  </div>
);
```

## All of them

| For | Classes |
| --- | --- |
| Buttons | `btn`, with `-primary`, `-secondary`, `-danger`, `-outline`, `-ghost`, `-sm`, `-lg`, `-block` |
| Forms | `input` with `-sm`, `-lg`, `-error`; `textarea`, `select`, `label`, `checkbox`, `radio`, `toggle`, `range`, `fieldset` |
| Boxes | `card` with `-body`, `-title`, `-actions`; `hero`, `stat`, `accordion`, `empty` |
| Messages | `alert` with `-info`, `-success`, `-warning`, `-danger`; `toast`, `banner`, `progress`, `skeleton`, `spinner` |
| Signs | `badge` with `-primary`, `-success`, `-warning`, `-danger`, `-outline`; `tag`, `chip`, `avatar`, `kbd`, `divider` |
| The way | `link`, `navbar`, `tabs`, `tab`, `tab-active`, `breadcrumb`, `pagination`, `footer` |
| In front | `modal`, `dropdown`, `drawer`, `tooltip` |
| Data | `data-table` |

`modal`, `dropdown`, `tabs` and the like are only the look. Opening, closing and the keyboard are up to you, or to [primitives](https://primitives.brishstack.com) and [ui](https://ui.brishstack.com), which do all of it.

## Change them

These classes take no variant: `md:btn` is not there. Put the variant on a class beside it, such as `btn md:px-8`.

**One:** put a class beside it. It wins, whatever the order: `btn rounded-full px-8`.

**All:** change what they read. Three values shape them, `--radius-control`, `--radius-corner` and `--radius-panel`, and [the colours with a job](themes.md#the-colours) fill them.

```css src/app.css
@theme {
  --color-primary: var(--color-jade-600);
  --radius-control: 999px;
}
```

**None:** a rule of your own CSS outside of any layer wins over all of ours, also one called `.btn`.
