---
'@brishstack/css': minor
---

First release: a utility CSS engine with Tailwind's vocabulary and no dependencies. `compile()` turns a stylesheet and a list of class names into layered CSS: the core utility families (877 classes), the core variants, and `@theme`. The computed styles of its utility classes match Tailwind 4.3.5 in Chromium, Firefox and WebKit, colour values excepted; the preflight is not compared.
