# Recipes

Parts to copy into your page. Each is only HTML and classes, so take the markup into any framework. Change the words, then the classes. Where the width matters, choose a device above the example.

## The top of a page

```tsx live=frame height=230
export default () => (
  <header class="flex w-full items-center gap-4 border-b border-line bg-surface px-4 py-3">
    <a class="font-semibold" href="#home">
      Tea house
    </a>
    <nav class="ms-auto hidden gap-4 text-sm sm:flex" aria-label="Tea house">
      <a class="hover:underline" href="#teas" aria-current="page">Teas</a>
      <a class="text-quiet hover:text-ink hover:underline" href="#visit">Visit</a>
    </nav>
    <a class="btn btn-primary btn-sm max-sm:ms-auto" href="#basket">
      Basket
    </a>
  </header>
);
```

On a phone the links are hidden, so give them a place in a menu there. Add `sticky top-0 z-10` to keep it in view.

## Pages at the side

```tsx live=frame height=260
export default () => (
  <div class="grid w-full gap-4 md:grid-cols-[9rem_1fr]">
    <nav aria-label="Office" class="flex gap-1 overflow-x-auto md:flex-col">
      {['Orders', 'Teas', 'People'].map((page, at) => (
        <a class="rounded-md px-3 py-2 text-sm hover:bg-soft aria-[current]:bg-soft aria-[current]:font-medium" href="#pages" aria-current={at === 0 ? 'page' : undefined}>
          {page}
        </a>
      ))}
    </nav>
    <div class="min-w-0 rounded-lg border border-line p-4">Your orders</div>
  </div>
);
```

On a phone the pages stand in a row above, and scroll sideways when there are many.

## Prices

```tsx live=frame height=370
const plans = [
  { name: 'A cup', price: '$3', what: ['One tea', 'Any day'] },
  { name: 'A month', price: '$29', what: ['A cup each day', 'New teas first', 'Bring a friend'], best: true },
];

export default () => (
  <ul class="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
    {plans.map(({ name, price, what, best }) => (
      <li class={`flex flex-col rounded-xl border bg-surface p-5 ${best ? 'border-primary shadow-lg' : 'border-line'}`}>
        <h3 class="flex items-center justify-between font-medium">
          {name}
          {best && <span class="badge badge-primary">Best</span>}
        </h3>
        <p class="mt-2 text-3xl font-semibold tabular-nums">{price}</p>
        <ul class="my-4 grid gap-1 text-sm text-quiet">
          {what.map((line) => (
            <li>{line}</li>
          ))}
        </ul>
        <a class={`btn mt-auto ${best ? 'btn-primary' : 'btn-outline'}`} href="#order">
          Take it
        </a>
      </li>
    ))}
  </ul>
);
```

`mt-auto` pushes the buttons to the end, so they stand in one line whatever is above them.

## A field with a mistake

```tsx live
export default () => (
  <div class="grid w-full max-w-xs gap-1.5">
    <label class="font-medium" for="cups">
      Cups
    </label>
    <input class="input input-error" id="cups" inputmode="numeric" value="many" aria-invalid="true" aria-describedby="cups-help" />
    <p class="text-sm text-danger-text" id="cups-help">
      Write a number, such as 2.
    </p>
  </div>
);
```

The colour alone is not enough: the text says what to do, and `aria-describedby` reads it to those who do not see it.

## Sign in

```tsx live height=390
export default () => (
  <div class="grid w-full place-items-center rounded-lg bg-soft p-6">
    <form class="card w-full max-w-xs gap-4 bg-surface p-6">
      <h3 class="text-center text-xl font-semibold">Welcome back</h3>
      <label class="label grid gap-1.5">
        Email
        <input class="input" type="email" autocomplete="username" />
      </label>
      <label class="label grid gap-1.5">
        Password
        <input class="input" type="password" autocomplete="current-password" />
      </label>
      <button type="button" class="btn btn-primary btn-block">
        Sign in
      </button>
    </form>
  </div>
);
```

For a page of its own, give the outer box `min-h-dvh`.

## Nothing here yet

```tsx live height=250
export default () => (
  <div class="grid w-full justify-items-center gap-2 rounded-xl border border-dashed border-edge p-10 text-center">
    <p class="font-medium">No orders yet</p>
    <p class="max-w-xs text-sm text-balance text-quiet">When somebody orders a tea, it stands here.</p>
    <a class="btn btn-primary mt-3" href="#add">
      Add the first one
    </a>
  </div>
);
```

## People in a list

```tsx live height=280
const people = [
  ['Mei', 'mei@tea.example', 'Owner'],
  ['Arif', 'arif@tea.example', 'Can edit'],
  ['Nadia', 'nadia@tea.example', 'Can read'],
];

export default () => (
  <ul class="w-full max-w-md divide-y divide-line rounded-xl border border-line bg-surface">
    {people.map(([name, mail, may]) => (
      <li class="flex items-center gap-3 p-3">
        <span class="avatar" aria-hidden="true">{name![0]}</span>
        <div class="min-w-0 flex-1">
          <p class="font-medium">{name}</p>
          <p class="truncate text-sm text-quiet">{mail}</p>
        </div>
        <span class="shrink-0 text-sm text-quiet">{may}</span>
      </li>
    ))}
  </ul>
);
```

`divide-y` draws a line between them, and none after the last.

## A wide table on a phone

```tsx live=frame height=300
const rows = [
  ['Darjeeling', 'India', '12', '$14.00'],
  ['Sencha', 'Japan', '3', '$11.50'],
  ['Keemun', 'China', '40', '$9.00'],
];

export default () => (
  <div class="w-full overflow-x-auto rounded-lg border border-line" tabindex="0" role="region" aria-label="Teas">
    <table class="w-full min-w-lg text-start text-sm">
      <thead class="bg-soft">
        <tr>
          {['Tea', 'From', 'Left', 'Price'].map((head, at) => (
            <th scope="col" class={`px-4 py-2 font-medium ${at > 1 ? 'text-end' : 'text-start'}`}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        {rows.map((row) => (
          <tr class="hover:bg-soft">
            {row.map((cell, at) => (
              <td class={`px-4 py-3 ${at > 1 ? 'text-end tabular-nums' : ''}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
```

The box scrolls, and the page does not. `tabindex` lets the keyboard scroll it too.

## Numbers at a glance

```tsx live
const facts = [
  ['Orders', '128', '12% more than last week'],
  ['Cups', '1,940', '3% more than last week'],
  ['Left', '9 kg', 'Order more by Friday'],
];

export default () => (
  <dl class="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-4">
    {facts.map(([name, value, about]) => (
      <div class="rounded-xl border border-line bg-surface p-4">
        <dt class="text-sm text-quiet">{name}</dt>
        <dd class="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
        <dd class="mt-1 text-sm text-quiet">{about}</dd>
      </div>
    ))}
  </dl>
);
```

## Choose one

```tsx live height=230
export default () => (
  <fieldset class="grid w-full max-w-sm gap-2">
    <legend class="mb-2 font-medium">How large?</legend>
    {[['A cup', '$3'], ['A pot', '$8']].map(([name, price], at) => (
      <label class="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-4 hover:border-edge has-checked:border-primary has-checked:bg-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
        <input class="radio" type="radio" name="size" checked={at === 0} />
        <span class="flex-1">{name}</span>
        <span class="tabular-nums">{price}</span>
      </label>
    ))}
  </fieldset>
);
```

The whole box can be pressed, since it is a `label`. `has-checked:` styles it by what is inside, with no script.

## Questions that open

```tsx live
export default () => (
  <div class="w-full max-w-md divide-y divide-line border-y border-line">
    {[['How hot should the water be?', 'About 90 degrees for black tea, and 70 for green.'], ['How long does it stay good?', 'A year, in a dark and dry place.']].map(([question, answer]) => (
      <details class="group">
        <summary class="flex cursor-pointer items-center justify-between gap-4 py-4 font-medium">
          {question}
          <span aria-hidden="true" class="text-xl transition group-open:rotate-45">
            +
          </span>
        </summary>
        <p class="pb-4 text-quiet">{answer}</p>
      </details>
    ))}
  </div>
);
```

`details` opens and closes by itself. The class only turns the sign.

## The end of a page

```tsx live=frame height=280
const parts: [string, string[]][] = [
  ['Tea', ['Black', 'Green', 'Oolong']],
  ['House', ['Visit', 'Work with us']],
];

export default () => (
  <footer class="flex w-full flex-wrap justify-between gap-8 border-t border-line p-6 text-sm">
    <div>
      <p class="font-semibold">Tea house</p>
      <p class="mt-1 text-quiet">Open every day from 8 to 6</p>
    </div>
    <div class="flex gap-10">
      {parts.map(([title, links]) => (
        <nav aria-label={title}>
          <p class="font-medium">{title}</p>
          <ul class="mt-2 grid gap-2">
            {links.map((link) => (
              <li>
                <a class="text-quiet hover:text-ink hover:underline" href="#more">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  </footer>
);
```

To hold it at the end of a short page: `flex min-h-dvh flex-col` on the `body`, and `flex-1` on the part above it.

You need parts that open, choose dates or are dragged? [ui](https://ui.brishstack.com) has 84 finished ones, made with these classes.
