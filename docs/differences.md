# What is different

Three things here are not as in Tailwind CSS: what is safe, what is finished, and where it can run. And some things Tailwind does better.

## Safe by default

A class can come from a comment or a CMS. Here it can never start a rule of its own, and in the browser it cannot load a picture from an address that you did not allow. [How it is made safe](safety.md)

## Some parts are finished

`btn`, `card`, `input` and 59 other classes give you the usual parts of a page. They stand in a layer below the others, so each class beside them wins: `btn px-8` is a wide button. [All of them](components.md)

## Our own colours

The palette has fifteen colours and five greys with names of their own, and colours with a job: `ink` for text, `canvas` for the page, `danger` for what cannot be undone. Tailwind's colours are one more import. [The colours](themes.md#the-colours)

## One engine, everywhere

The same code runs in Vite, in the command, on a server and in a browser. It is plain JavaScript: 40 kB, without dependencies, and without a program for each kind of computer.

## Where Tailwind is ahead

- **Speed of large projects.** The newest Tailwind has an engine in Rust. We compare ourselves with its JavaScript package only, and say no more than that.
- **Tools.** It has an extension for VS Code, a plugin for PostCSS, and many plugins by others.
- **Age.** Thousands of teams have found its mistakes. Nobody has used ours in a large project yet.
- **Unknown classes.** When most class names in a project are wrong, we take about 1.7 times as long, since we look for the right one each time.

## The numbers

| First build | css | Tailwind CSS |
| --- | ---: | ---: |
| 2,767 classes | 13.1 ms | 20.2 ms |
| 13,835 classes | 66.9 ms | 139.9 ms |
| 18,835, most of them wrong | 226.0 ms | 132.7 ms |

Next to the JavaScript package of Tailwind CSS 4.3.5, set-up included, on an Apple M1, 23 December 2026. [How we measure](https://github.com/BrishStack/css/blob/main/BENCHMARKS.md), and what we do not claim.
