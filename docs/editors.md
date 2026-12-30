# Editors and Prettier

Sort classes, find mistakes and see what a class does. These are functions for your own tools. There is no extension for VS Code yet.

## Find mistakes

`getDiagnostics` reads HTML or JSX and names each class that does not exist:

```ts
import { getDiagnostics } from '@brishstack/css/tooling';

getDiagnostics('<p class="flexx p-4">');
// [{ className: 'flexx', start: 10, end: 15, message: 'Unknown class "flexx" (did you mean "flex"?)' }]
```

Use it in a test, and no wrong class gets into your project:

```ts
import { readFileSync } from 'node:fs';
import { getDiagnostics } from '@brishstack/css/tooling';

const wrong = getDiagnostics(readFileSync('src/page.tsx', 'utf8'));
if (wrong.length) throw new Error(wrong.map(({ message }) => message).join('\n'));
```

It does not know [your own classes](own-classes.md). For those, see [with your own stylesheet](#with-your-own-stylesheet).

## Sort

```ts
import { sortClasses } from '@brishstack/css/tooling';

sortClasses('p-4 btn flex mine'); // 'mine btn flex p-4'
```

Names that are not ours come first, then component classes, then the others in the order in which they win. `sortMarkupClasses` does it for a whole file:

```ts sort.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { sortMarkupClasses } from '@brishstack/css/prettier';

for (const file of process.argv.slice(2)) writeFileSync(file, sortMarkupClasses(readFileSync(file, 'utf8')));
```

```sh
node sort.mjs src/page.tsx src/card.tsx
```

Run it after Prettier. It changes only what stands in `class="…"` and `className="…"`.

## Suggest and explain

```ts
import { getCompletions, getHover } from '@brishstack/css/tooling';

getCompletions('rounded-', 5); // the first five that start so
getHover('p-4')?.css; // the CSS of this class
```

The [class finder](https://css.brishstack.com/docs/classes) is made with these two.

## With your own stylesheet

`createTooling` does all this for one project. It knows the colours, classes, variants and prefix in your CSS:

```ts
import { createTooling } from '@brishstack/css/tooling';

const project = createTooling(`
@import "@brishstack/css";
@theme { --color-brand: #1c6ea8; }
@components { .ticket { padding: 1rem; } }
`);

project.complete('md:bg-bra'); // [{ label: 'md:bg-brand', kind: 'utility', color: { value: '#1c6ea8', alpha: 1 } }]
project.hover('ticket')?.css; // the CSS of your class
project.color('text-brand/50'); // { value: '#1c6ea8', alpha: 0.5 }
project.diagnose('<p class="ticket flexx">'); // only flexx, with suggestion: 'flex'
project.sort('p-4 ticket mine'); // 'mine ticket p-4'
```

It reads only the text you give it. `inlineImports` puts the CSS of your own `@import`s in, as the build does:

```ts
import { readFileSync } from 'node:fs';
import { inlineImports } from '@brishstack/css/files';
import { createTooling } from '@brishstack/css/tooling';

const file = '/work/shop/src/app.css';
const project = createTooling(inlineImports(readFileSync(file, 'utf8'), file).css);
```

Make a new one when the CSS changes.

## Names of your values

`generateTokensDts` writes a type with the names of all your theme values. A typo in one is then a mistake that TypeScript shows:

```ts
import { readFileSync, writeFileSync } from 'node:fs';
import { generateTokensDts } from '@brishstack/css/tokens';

writeFileSync('src/theme.d.ts', generateTokensDts(readFileSync('src/app.css', 'utf8')));
```
