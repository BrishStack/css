# When a class does nothing

The class is on the element, and nothing changes. It is nearly always one of these.

First look at the element in the tools of your browser: press `F12`, and choose it. Is there a rule for your class? Then something else wins, see 5 to 7. Is there none? Then it was never made, see 1 to 4.

## 1. The name is wrong

A name that does not exist is left out. The build tells you when it is nearly the name of one of ours:

```text
src/page.tsx: Unknown class "flexx" (did you mean "flex"?)
```

It looks only at what is written in `class="..."` or `className="..."`, and not at classes that your own stylesheets have. Any other word could be a class too, and most are none, so it says nothing of those. A test can tell you of every name we do not know:

```ts
import { readFileSync } from 'node:fs';
import { getDiagnostics } from '@brishstack/css/tooling';

for (const { message } of getDiagnostics(readFileSync('src/page.tsx', 'utf8'))) console.log(message);
// Unknown class "flexx" (did you mean "flex"?)
```

Or type the name into the [class finder](https://css.brishstack.com/docs/classes). `bg-blue-500` and the other colours of Tailwind need [one more import](themes.md).

## 2. The name is made of pieces

The build reads your files as text. It does not run them, so it finds only names that are written out:

```tsx
declare const colour: 'jade' | 'chili';

const wrong = `bg-${colour}-500`;
const right = { jade: 'bg-jade-500', chili: 'bg-chili-500' }[colour];
```

Do the names come from a database? Then name all that may come. In a file beside your stylesheet:

```txt src/more-classes.txt
bg-jade-500 bg-chili-500 bg-mango-500
```

```css src/app.css
@import "@brishstack/css";
@source ".";
@source "./more-classes.txt";
```

For a value that can be anything, such as a width in percent, use `style`: `style="width: 37%"`.

## 3. The file is not read

In a folder, these files are read: `.html`, `.htm`, `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.php`, `.vue`, `.svelte`, `.astro`, `.erb`, `.twig`, `.md` and `.mdx`. Folders called `node_modules` and `dist` are left out. Another kind of file, or a package, needs to be named:

```css src/app.css
@import "@brishstack/css";
@source ".";
@source "../views/tea.liquid";
@source "../node_modules/tea-kit/dist";
```

The first `@source` takes the place of the whole project. So name your own files too, as here.

## 4. The stylesheet is not there

- Is `app.css` imported in your app, or linked in the page?
- Does it begin with `@import "@brishstack/css";`?
- With Vite: does `brishstackCss()` stand in `plugins`?

## 5. Another class wins

Two classes on one element set the same thing: `p-2 p-4`. The order in `class` does not count. The order in the stylesheet does, and you do not see it. So never write both. In a component that takes classes from outside, let [`bx`](own-classes.md#in-javascript) keep the last one:

```ts
import { bx } from '@brishstack/css/merge';

bx('p-4', 'p-2'); // 'p-2'
```

This is who wins, from weak to strong:

1. the base styles, and yours in `@base`
2. component classes, such as `btn`
3. all other classes, such as `p-4`; those with a variant, such as `md:p-4`, come after those without
4. your own CSS outside of any layer
5. a class with `!` at its end: `p-4!`
6. `style="…"` on the element, but not over a `!`

`p-4!` is for the CSS of others that you cannot change. When you need it against your own, look for the second class instead.

## 6. Your own CSS is in the way

CSS outside of a layer wins over every class here, however short it is. An old `a { color: blue }` then beats `text-ink`. Put it in a layer:

```css src/app.css
@import "@brishstack/css";

@base {
  a { color: blue; }
}
```

## 7. The class needs something else

| It does nothing | It needs |
| --- | --- |
| `gap-4`, `items-center`, `justify-between` | `flex` or `grid` on the same element |
| `z-10`, `top-0`, `inset-0` | `relative`, `absolute`, `fixed` or `sticky` on it |
| `h-full` | a height on the box around it |
| `w-20` or `mt-4` on a `span` or a link | `inline-block`, `block`, or a row around it |
| `truncate` in a row | `min-w-0` on the part around it |
| `group-hover:…` | `group` on a box around it |
| `peer-checked:…` | `peer` on a field before it, with the same parent |
| `@sm:…` | `@container` on a box around it |
| `before:…` | nothing, but it is empty: give it a size, or `before:content-['→']` |
| `dark:…` with a switch on your page | [one rule](themes.md#dark), or it follows the device |

## 8. The browser's look is gone

Titles are small, lists have no dots, links are not blue. That is on purpose: the base styles take away what differs between browsers. They also count for HTML of others on your page.

| Back | Write |
| --- | --- |
| dots | `list-disc ps-5` |
| a link that looks like one | `link` |
| the size of a title | `text-2xl font-semibold` |
| space between paragraphs | `space-y-4` on the box around them |

Still nothing? [Tell us](https://github.com/BrishStack/css/issues), with the element and its classes.
