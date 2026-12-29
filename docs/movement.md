# Movement

A change that takes a moment is easier to follow than one that jumps. Keep it short, and leave it out for those who do not want it.

## From one state to another

`transition` on the element, and then change it with a variant:

```tsx live
export default () => (
  <button type="button" class="rounded-xl border border-line bg-surface px-6 py-4 font-medium transition duration-200 hover:-translate-y-1 hover:shadow-lg active:translate-y-0 active:scale-97">
    Point at me, press me
  </button>
);
```

| Write | It |
| --- | --- |
| `transition` | moves colours, shadows, opacity, and place |
| `transition-colors`, `transition-opacity` | only these |
| `transition-all` | everything, also what costs the browser much work |
| `duration-200` | takes 200 milliseconds. Without it, 150 |
| `ease-out` | starts fast and ends slowly. Good for what comes in |
| `delay-100` | waits a little first |

Move things with `translate-*`, `scale-*`, `rotate-*` and `opacity-*`. The browser can do these smoothly also on a slow phone. A changing `w-*`, `h-*` or `mt-*` makes it lay out the page again for every picture.

## Come in

`starting:` tells from where a new element comes:

```tsx live
import { Show, signal } from '@brishstack/js';

export default () => {
  const [open, setOpen] = signal(false);

  return (
    <div class="grid h-32 w-full max-w-xs content-start gap-3">
      <button type="button" class="btn" aria-expanded={String(open())} onClick={() => setOpen(!open())}>
        {open() ? 'Hide' : 'Show'} the answer
      </button>
      <Show when={open()}>
        <p class="alert alert-success transition duration-300 starting:-translate-y-2 starting:opacity-0">Three minutes.</p>
      </Show>
    </div>
  );
};
```

An older browser does not know this, and shows the element at once. Nothing is lost.

## Go on and on

```tsx live
export default () => (
  <div class="flex flex-wrap items-center justify-center gap-10">
    <span class="size-8 animate-spin rounded-full border-4 border-line border-t-primary" role="status" aria-label="Loading" />
    <span class="relative flex size-4">
      <span class="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
      <span class="relative inline-flex size-4 rounded-full bg-success" />
    </span>
    <span class="h-4 w-32 animate-pulse rounded bg-line" />
    <span class="size-6 animate-bounce rounded-full bg-mango-400" />
  </div>
);
```

`animate-spin` for waiting, `animate-ping` for something new, `animate-pulse` for a place where text will be. For the first and the last there are ready classes: `spinner` and `skeleton`.

## Your own

```css src/app.css
@import "@brishstack/css";

@theme {
  --animate-drift: drift 3s ease-in-out infinite alternate;
}
@keyframes drift {
  to { transform: translateX(2rem); }
}
```

Now there is `animate-drift`.

## For those who do not want it

Movement makes some people feel sick, and they can say so on their device. Ask for it with `motion-reduce:`, or turn it around with `motion-safe:`:

```html
<span class="animate-bounce motion-reduce:animate-none">…</span>
<a class="motion-safe:transition motion-safe:hover:-translate-y-1">…</a>
```

A colour that fades may stay. What flies, turns or jumps should go. What tells that something is loading should stay, or say it in words.
