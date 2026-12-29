# How to think in classes

You do not write a rule for a card. You put small classes on the element, and each does one thing. This guide builds one card that way, from plain HTML to the end.

## 1. Start with the HTML

First write what it is, with no class at all:

```tsx live
export default () => (
  <article>
    <h2>Darjeeling</h2>
    <p>Light, from the first harvest.</p>
    <a href="#teas">See the tea</a>
  </article>
);
```

It looks like nothing, and that is right. The base styles take away the margins and sizes of the browser, so each look you see later is one you asked for.

## 2. Give it space

Space makes most of a design. `p-5` is space inside, `mt-1` is space above:

```tsx live
export default () => (
  <article class="w-full max-w-xs p-5">
    <h2>Darjeeling</h2>
    <p class="mt-1">Light, from the first harvest.</p>
    <a class="mt-4 inline-block" href="#teas">See the tea</a>
  </article>
);
```

The number counts steps of 0.25rem, which is 4 pixels. So `p-5` is 20 pixels, and `mt-1` is 4. Any number works, also `p-13`. Stay with a few of them, and things line up by themselves.

## 3. Say what matters

A title is larger and bolder. What matters less is quieter:

```tsx live
export default () => (
  <article class="w-full max-w-xs p-5">
    <h2 class="text-lg font-semibold">Darjeeling</h2>
    <p class="mt-1 text-quiet">Light, from the first harvest.</p>
    <a class="mt-4 inline-block font-medium text-primary-text" href="#teas">See the tea</a>
  </article>
);
```

`text-quiet` is a colour with a job. Your theme says once which grey that is, in light and in dark. [Themes](themes.md#the-colours) has all of them.

## 4. Draw the box

```tsx live
export default () => (
  <article class="w-full max-w-xs rounded-xl border border-line bg-surface p-5 shadow-sm">
    <h2 class="text-lg font-semibold">Darjeeling</h2>
    <p class="mt-1 text-quiet">Light, from the first harvest.</p>
    <a class="mt-4 inline-block font-medium text-primary-text" href="#teas">See the tea</a>
  </article>
);
```

## 5. Answer the pointer

`hover:` stands before a class and says when it counts:

```tsx live
export default () => (
  <article class="group w-full max-w-xs rounded-xl border border-line bg-surface p-5 shadow-sm transition hover:border-ink hover:shadow-lg">
    <h2 class="text-lg font-semibold">Darjeeling</h2>
    <p class="mt-1 text-quiet">Light, from the first harvest.</p>
    <a class="mt-4 inline-block font-medium text-primary-text group-hover:underline" href="#teas">
      See the tea
    </a>
  </article>
);
```

Point at the card: its border changes, and the link in it too. `group` on the box and `group-hover:` inside do that. There are [88 such words](https://css.brishstack.com/docs/all-variants) for before a class.

## How to read a name

| Part | Such as | Says |
| --- | --- | --- |
| what | `p-4`, `text-lg`, `bg-soft` | padding, size of the text, background |
| which side | `pt-4`, `px-4`, `ms-2` | above; left and right; before, in the direction of the text |
| how much | `p-4`, `w-1/2`, `w-full` | four steps, a half, all |
| when | `hover:p-4`, `md:p-4` | when pointed at, from a middle width on |
| once only | `p-[13px]` | exactly this |

You do not learn them by heart. Search the [class finder](https://css.brishstack.com/docs/classes) for the CSS you know, such as `border-radius`, and it shows the class.

## When the list gets long

A long list of classes is normal, and it is all in one place. When the same list stands in three places, do one of these:

1. **Make a component** of it in your framework. The classes are then written once.
2. **Take a ready one.** `card`, `btn` and `input` are such lists with a name: see [component classes](components.md).
3. **Name it yourself**, when you have no components: see [your own classes](own-classes.md).

Next: [put things side by side](layout.md).
