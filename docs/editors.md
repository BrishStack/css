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

It does not know [your own classes](own-classes.md), so leave those out.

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

## Names of your values

`generateTokensDts` writes a type with the names of all your theme values. A typo in one is then a mistake that TypeScript shows:

```ts
import { readFileSync, writeFileSync } from 'node:fs';
import { generateTokensDts } from '@brishstack/css/tokens';

writeFileSync('src/theme.d.ts', generateTokensDts(readFileSync('src/app.css', 'utf8')));
```
