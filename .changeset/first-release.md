---
'@brishstack/css': minor
---

First release: a utility CSS engine with Tailwind's vocabulary and no dependencies. `compile()` turns a stylesheet and a list of class names into layered CSS: the common Tailwind 4.3.5 vocabulary (14,669 / 23,286 classes, 63.0%), the core variants, `@theme`, and `@keyframes`. The computed styles of its utility classes match Tailwind 4.3.5 in Chromium, Firefox and WebKit, colour values excepted; the preflight is not compared.
