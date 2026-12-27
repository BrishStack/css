# Without a build

One script styles a page in the browser: no command, no `node_modules` on the server. It is made for prototypes, for pages of a CMS, and for markup that you do not know beforehand.

```html index.html
<script type="module">
  import { startRuntime } from '/node_modules/@brishstack/css/dist/runtime.js';

  startRuntime();
</script>
```

It reads the classes of the page, writes the CSS for them, and goes on to watch: a class that a script adds later works too.

> [!NOTE]
> The script is 38 kB. When you can build, [do so](index.md): then the reader loads only a small stylesheet.

## Your theme

```js
import { startRuntime } from '@brishstack/css/runtime';

startRuntime({
  css: `
    @import "@brishstack/css";
    @theme { --color-primary: #0a6b4f; }
  `,
});
```

## Options

| Option | Does | Without it |
| --- | --- | --- |
| `css` | the stylesheet, as you would write it in a file | only ours |
| `root` | the page, or the shadow root of an element | the page |
| `observe` | watches for new classes | yes |
| `darkMode` | `'class'`: `dark:` follows `class="dark"` | follows the device |
| `allowedUrls` | addresses that classes may load from, [see here](safety.md#addresses) | none |
| `maxClasses` | how many classes it keeps | 4,096 |
| `maxClassLength` | how long one may be | 200 signs |
| `initialClasses` | classes whose CSS the server has sent already | none |

It gives back what you need to steer it:

```js
import { startRuntime } from '@brishstack/css/runtime';

const styles = startRuntime({ observe: false });

styles.update(['p-4', 'text-lg']); // these too
styles.scan(document.querySelector('#comments')); // read this part again
styles.destroy(); // stop, and take the styles away
```

## Without a flash

The page would show for a moment before its styles are there. Hide it until then:

```html index.html
<style>
  html:not(.ready) body { visibility: hidden; }
</style>
<noscript><style>body { visibility: visible !important; }</style></noscript>
<script type="module">
  import { startRuntime } from '/node_modules/@brishstack/css/dist/runtime.js';

  startRuntime();
  document.documentElement.classList.add('ready');
</script>
```

Better still, let your server write the CSS of the first page: `compile` works in Node, Bun and Deno.

```js
import { compile, scanText } from '@brishstack/css';

const page = '<p class="p-4 text-lg">Tea</p>';
const { css } = compile('@import "@brishstack/css";', { candidates: scanText(page) });
```

## Browsers

Chrome, Edge and Firefox in their last two versions, and Safari from 16.4.
