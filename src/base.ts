// The text of base.css (a test keeps the two equal): a module, so compile() reads no file in any runtime.
export const BASE = `*,
::before,
::after,
::backdrop,
::file-selector-button {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0 solid;
}
html,
:host {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(--default-font-family, ui-sans-serif, system-ui, sans-serif);
  -webkit-tap-highlight-color: transparent;
}
body {
  line-height: inherit;
}
h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}
a {
  color: inherit;
  text-decoration: inherit;
}
code,
kbd,
samp,
pre {
  font-family: var(--default-mono-font-family, ui-monospace, monospace);
  font-size: 1em;
}
b,
strong {
  font-weight: bolder;
}
ol,
ul,
menu {
  list-style: none;
}
table {
  border-collapse: collapse;
  border-color: inherit;
  text-indent: 0;
}
img,
svg,
video,
canvas,
audio,
iframe,
embed,
object {
  display: block;
  vertical-align: middle;
}
img,
video {
  max-width: 100%;
  height: auto;
}
button,
input,
select,
optgroup,
textarea,
::file-selector-button {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}
textarea {
  resize: vertical;
}
::placeholder {
  opacity: 1;
}
[hidden]:where(:not([hidden="until-found"])) {
  /* biome-ignore lint/complexity/noImportantStyles: a hidden element stays hidden whatever its display utility says */
  display: none !important;
}
`;
