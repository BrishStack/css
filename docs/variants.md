# Variants

A variant stands before a class and says when it counts: `hover:underline`, `md:flex`, `dark:bg-black`. All 88 of Tailwind CSS 4.3.5 are there, and [this page](https://css.brishstack.com/docs/all-variants) lists each one.

```tsx live height=230
export default () => (
  <label class="group flex w-full max-w-sm cursor-pointer items-center gap-3 rounded-lg border border-line p-4 hover:border-ink has-checked:border-ink has-checked:bg-soft">
    <input type="checkbox" class="checkbox peer" />
    <span class="group-hover:underline">Send me the first harvest</span>
    <span class="ms-auto hidden text-sm text-quiet peer-checked:block">Good choice</span>
  </label>
);
```

Several can stand in a row, and are read from the left: `md:hover:underline` is "from a middle width on, when pointed at".

## Which one

| When | Variants |
| --- | --- |
| it is pointed at, focused, pressed | `hover`, `focus`, `focus-visible`, `focus-within`, `active` |
| a field is in a state | `checked`, `disabled`, `required`, `invalid`, `user-invalid`, `placeholder-shown`, `read-only` |
| it has a place in a list | `first`, `last`, `odd`, `even`, `only`, `nth-3`, `nth-last-2` |
| the window is wide, or narrow | `sm`, `md`, `lg`, `xl`, `2xl`; `max-md`; `min-[50rem]`, `max-[30rem]` |
| the box around it is wide | `@container` on the box, then `@sm`, `@md`, `@max-lg`, `@min-[30rem]` |
| something around it, before it or in it | `group-hover`, `peer-checked`, `has-checked`, `in-focus` |
| an attribute has a value | `aria-expanded`, `aria-[sort=ascending]`, `data-[state=open]`, `open` |
| the reader has a wish | `dark`, `motion-reduce`, `contrast-more`, `forced-colors`, `print`, `rtl` |
| the browser can do something | `supports-[display:grid]`, `noscript`, `pointer-coarse` |
| a part of it | `before`, `after`, `placeholder`, `marker`, `selection`, `file`, `backdrop` |
| something is not so | `not-hover`, `not-last` |
| all inside it | `*:p-2` for the children, `**:p-2` for all below |

## Widths

| | From |
| --- | --- |
| `sm` | 40rem, 640 px |
| `md` | 48rem, 768 px |
| `lg` | 64rem, 1024 px |
| `xl` | 80rem, 1280 px |
| `2xl` | 96rem, 1536 px |

Without a variant a class counts for all widths. So start with the phone, and add what a wide window changes. Each of the five can have another value: `--breakpoint-md: 50rem`. For a sixth, write it in brackets: `min-[90rem]:flex`.

## Around, before and in it

Write `group` on the box, and `group-hover:` on what is inside it. Write `peer` on a field, and `peer-checked:` on what comes after it. With more than one, give them names: `group/row` and `group-hover/row:underline`.

`hover:` counts only on devices that can point, so nothing sticks after a tap on a phone.

## Your own

```css src/app.css
@variants {
  hocus (&:hover, &:focus-visible);
}
```

Now `hocus:underline` works. For one time, write the condition in brackets: `[&_svg]:size-4`.
