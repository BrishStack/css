# Safety

Classes can come from people you do not know: a page from a CMS, a comment, an answer of an AI. `@brishstack/css` treats every class as untrusted, so the worst one can do is nothing.

## What is checked

| Someone writes | What happens |
| --- | --- |
| a class with `{`, `}`, `;` or quotes in it | each sign is escaped, so the class stays a name and cannot start a rule of its own |
| a value in brackets, such as `w-[...]` | it is read before it becomes CSS. One with a brace, a comment or an open quote gives no CSS, and a warning |
| a condition in brackets, such as `data-[...]:` | only names, numbers and lengths are taken |
| a picture from another address, such as `bg-[url(...)]` | in the browser it is refused, until you [allow the address](#addresses) |
| thousands of classes, or very long ones | the browser part keeps 4,096 classes, each of 200 signs at most. You can change both |

The package has no dependencies, so there is no code of others in it.

## Addresses

A class that loads a picture tells its server who is reading, and when. So `startRuntime()` refuses all of them at first. Name the addresses you trust:

```ts
import { startRuntime } from '@brishstack/css/runtime';

startRuntime({ allowedUrls: ['https://cdn.example.com'] });
```

`https://cdn.example.com/tea.jpg` now works, and `https://cdn.example.com.evil.net/tea.jpg` still does not. A function that gives true or false works too. This covers `url()`, `src()`, `image-set()`, `cross-fade()` and `image()`. `javascript:` and `vbscript:` are always refused.

A build does not do this: there you write the classes yourself. Check them first when a build reads classes of others:

```ts
import { isUrlAllowed } from '@brishstack/css/runtime';

isUrlAllowed('bg-[url(https://tracker.example/x.gif)]'); // false
```

## What it does not do

- **It does not clean HTML.** A `<script>` in a comment is still a script. Clean markup of others before you show it.
- **Your stylesheet is trusted.** Whoever can write in `@theme`, `@components` or `@utilities` can write any CSS. Never put text of others there.
- **Allowed classes can still look bad.** Somebody can make a text large, or cover a button with `fixed inset-0`. Keep content of others in a box with `contain: layout`, or allow only the classes that you want.

## How it is tested

Every run of the tests throws 20,000 hostile classes at the compiler and checks that none gets out of its rule. Others check that long and nested input takes no more time than its length explains. The blocked addresses are tested in Chromium, Firefox and WebKit.

```sh
npm test
npm run test:browser
```

Found a way around it? [Tell us in private](../SECURITY.md), please.
