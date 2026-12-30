# With your framework

These are plain classes, so they work wherever HTML is made. Only two things differ: who builds the stylesheet, and how you write a list of classes.

## React, Preact, Vue, Solid and Svelte with Vite

Add the plugin beside the one of your framework:

```sh
npm install --save-dev @brishstack/css
```

```js vite.config.js check=no
import { brishstackCss } from '@brishstack/css/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [brishstackCss(), vue()] });
```

```css src/app.css
@import "@brishstack/css";
```

Import `app.css` in your first file. Then use classes as your framework writes them:

```jsx check=no
// React and Preact
<button className={bx('btn', isMain && 'btn-primary', className)}>Order</button>
```

```jsx check=no
// Solid
<button class={bx('btn', isMain() && 'btn-primary', props.class)}>Order</button>
```

```vue
<!-- Vue -->
<button class="btn" :class="{ 'btn-primary': isMain }">Order</button>
```

```svelte
<!-- Svelte -->
<button class={['btn', isMain && 'btn-primary']}>Order</button>
```

`bx` comes from `@brishstack/css/merge`. You need it where a component takes classes from outside: it [keeps the last of two](own-classes.md#in-javascript). In Vue, `<style scoped>` goes on working beside it.

## Next.js, Angular and others with their own build

There is no plugin for them. Let the command write a stylesheet, and load that one as you load any other:

```json package.json
{
  "scripts": {
    "css": "bscss build styles/app.css -o styles/out.css --content app --content components --watch"
  }
}
```

Run it beside your server while you work. Before you publish, run it once without `--watch` and with `--minify`. Do not write `out.css` by hand, and leave it out of git.

In an Angular template:

```html
<button class="btn" [class.btn-primary]="isMain()">Order</button>
```

`--content` names the folders with your classes. Name them all: without it, the command reads the whole project.

## Pages from a server: Laravel, WordPress, Django, Rails

The command does not care which language your pages are in. It reads the text and finds the classes. PHP, HTML, ERB and Twig files it takes by itself, and so also Blade:

```sh
npx bscss build resources/css/app.css -o public/app.css --content resources/views --watch
```

```html
<link rel="stylesheet" href="/app.css" />
```

A Laravel project has Vite already, so the plugin works there too. Name the folder with your views in the stylesheet, and keep the plugin of Laravel in `vite.config.js`:

```css resources/css/app.css
@import "@brishstack/css";
@source "../views";
@source "../js";
```

In a folder it reads only [some kinds of files](not-working.md#3-the-file-is-not-read). Name each file of another kind by itself. Most shells do it for you:

```sh
npx bscss build app.css -o public/app.css $(find templates -name '*.liquid' | sed 's/^/--content /')
```

## No build at all

A script can make the styles in the browser: see [without a build](in-the-browser.md). It is good for trying something out, and for pages whose classes nobody knows beforehand.

## With js and ui

- [js](https://js.brishstack.com) takes `class` as text. Put `brishstackCss()` before its compiler.
- [ui](https://ui.brishstack.com) is made with these classes. Its [Start page](https://ui.brishstack.com/docs/start) sets up both.
