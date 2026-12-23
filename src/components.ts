import type { Declaration } from './registry.js';

export interface ComponentRule {
  /** Selector suffix appended to `.name` (e.g. `""`, `":hover"`, `":disabled"`). */
  suffix?: string;
  declarations: Declaration[];
}

export interface ComponentDef {
  /** Conflict group for `bx()` (e.g. `btn-size` so `btn-sm btn-lg` keeps `btn-lg`). */
  group?: string;
  rules: ComponentRule[];
}

/**
 * Built-in component classes for `@layer bs.components` (below `bs.utilities`, so any utility overrides them).
 * Names are bare (`.btn`, `.card`, ...) by design. All rules are flat (no CSS nesting, iOS 16.4 safe).
 */
/** The built-in component named `name`, if any. Own keys only: `constructor` and `toString` are not components. */
export const builtinComponent = (name: string): ComponentDef | undefined =>
  Object.hasOwn(COMPONENTS, name) ? COMPONENTS[name] : undefined;

export const COMPONENTS: Record<string, ComponentDef> = {
  btn: {
    group: 'btn',
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['justify-content', 'center'],
          ['gap', 'calc(var(--spacing) * 2)'],
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'transparent'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.25'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['text-decoration', 'none'],
          ['white-space', 'nowrap'],
          ['cursor', 'pointer'],
          ['user-select', 'none'],
          ['background-color', 'var(--color-gray-100)'],
          ['color', 'var(--color-gray-900)'],
          ['transition-property', 'color, background-color, border-color, box-shadow, opacity'],
          ['transition-duration', 'var(--default-transition-duration)'],
          ['transition-timing-function', 'var(--default-transition-timing-function)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-gray-200)']] },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-blue-600)'],
          ['outline-offset', '2px'],
        ],
      },
      {
        suffix: ':disabled',
        declarations: [
          ['opacity', '0.5'],
          ['cursor', 'not-allowed'],
          ['pointer-events', 'none'],
        ],
      },
    ],
  },
  'btn-primary': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-blue-600)'],
          ['color', '#fff'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-blue-700)']] },
    ],
  },
  'btn-secondary': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-slate-700)'],
          ['color', '#fff'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-slate-800)']] },
    ],
  },
  'btn-danger': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-red-600)'],
          ['color', '#fff'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-red-700)']] },
    ],
  },
  'btn-outline': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'transparent'],
          ['border-color', 'var(--color-gray-300)'],
          ['color', 'var(--color-gray-900)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-gray-100)']] },
    ],
  },
  'btn-ghost': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'transparent'],
          ['border-color', 'transparent'],
          ['color', 'var(--color-gray-900)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-gray-100)']] },
    ],
  },
  'btn-sm': {
    group: 'btn-size',
    rules: [
      {
        declarations: [
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 1.5)'],
          ['font-size', 'var(--text-xs)'],
        ],
      },
    ],
  },
  'btn-lg': {
    group: 'btn-size',
    rules: [
      {
        declarations: [
          ['padding-inline', 'calc(var(--spacing) * 6)'],
          ['padding-block', 'calc(var(--spacing) * 3)'],
          ['font-size', 'var(--text-base)'],
        ],
      },
    ],
  },
  'btn-block': {
    group: 'btn-block',
    rules: [{ declarations: [['width', '100%']] }],
  },
  card: {
    group: 'card',
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['border-radius', 'var(--radius-lg)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['background-color', '#fff'],
          ['box-shadow', 'var(--shadow-sm)'],
          ['overflow', 'hidden'],
        ],
      },
    ],
  },
  'card-body': {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['gap', 'calc(var(--spacing) * 2)'],
          ['padding', 'calc(var(--spacing) * 6)'],
        ],
      },
    ],
  },
  'card-title': {
    rules: [
      {
        declarations: [
          ['font-size', 'var(--text-lg)'],
          ['line-height', '1.4'],
          ['font-weight', 'var(--font-weight-semibold)'],
          ['color', 'var(--color-gray-900)'],
        ],
      },
    ],
  },
  'card-actions': {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['justify-content', 'flex-end'],
          ['gap', 'calc(var(--spacing) * 2)'],
          ['margin-top', 'calc(var(--spacing) * 2)'],
        ],
      },
    ],
  },
  badge: {
    group: 'badge',
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 1)'],
          ['padding-inline', 'calc(var(--spacing) * 2.5)'],
          ['padding-block', 'calc(var(--spacing) * 0.5)'],
          ['border-radius', '9999px'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'transparent'],
          ['font-size', 'var(--text-xs)'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['line-height', '1.4'],
          ['white-space', 'nowrap'],
          ['background-color', 'var(--color-gray-100)'],
          ['color', 'var(--color-gray-800)'],
        ],
      },
    ],
  },
  'badge-primary': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-blue-600)'],
          ['color', '#fff'],
        ],
      },
    ],
  },
  'badge-success': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-green-600)'],
          ['color', '#fff'],
        ],
      },
    ],
  },
  'badge-warning': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-amber-500)'],
          ['color', 'var(--color-gray-950)'],
        ],
      },
    ],
  },
  'badge-danger': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-red-600)'],
          ['color', '#fff'],
        ],
      },
    ],
  },
  'badge-outline': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'transparent'],
          ['border-color', 'var(--color-gray-300)'],
          ['color', 'var(--color-gray-800)'],
        ],
      },
    ],
  },
  alert: {
    group: 'alert',
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 3)'],
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 3)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['background-color', 'var(--color-gray-50)'],
          ['color', 'var(--color-gray-900)'],
          ['font-size', 'var(--text-sm)'],
        ],
      },
    ],
  },
  'alert-info': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'var(--color-blue-200)'],
          ['background-color', 'var(--color-blue-50)'],
          ['color', 'var(--color-blue-900)'],
        ],
      },
    ],
  },
  'alert-success': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'var(--color-green-200)'],
          ['background-color', 'var(--color-green-50)'],
          ['color', 'var(--color-green-900)'],
        ],
      },
    ],
  },
  'alert-warning': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'var(--color-amber-200)'],
          ['background-color', 'var(--color-amber-50)'],
          ['color', 'var(--color-amber-900)'],
        ],
      },
    ],
  },
  'alert-danger': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'var(--color-red-200)'],
          ['background-color', 'var(--color-red-50)'],
          ['color', 'var(--color-red-900)'],
        ],
      },
    ],
  },
  input: {
    group: 'input',
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['width', '100%'],
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['background-color', '#fff'],
          ['color', 'var(--color-gray-900)'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.4'],
        ],
      },
      {
        suffix: ':focus',
        declarations: [
          ['outline', '2px solid var(--color-blue-600)'],
          ['outline-offset', '0'],
          ['border-color', 'var(--color-blue-600)'],
        ],
      },
      {
        suffix: ':disabled',
        declarations: [
          ['opacity', '0.5'],
          ['cursor', 'not-allowed'],
        ],
      },
    ],
  },
  'input-sm': {
    group: 'input-size',
    rules: [
      {
        declarations: [
          ['padding-inline', 'calc(var(--spacing) * 2.5)'],
          ['padding-block', 'calc(var(--spacing) * 1)'],
          ['font-size', 'var(--text-xs)'],
        ],
      },
    ],
  },
  'input-lg': {
    group: 'input-size',
    rules: [
      {
        declarations: [
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 3)'],
          ['font-size', 'var(--text-base)'],
        ],
      },
    ],
  },
  'input-error': {
    group: 'input-state',
    rules: [{ declarations: [['border-color', 'var(--color-red-500)']] }],
  },
  textarea: {
    group: 'textarea',
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['width', '100%'],
          ['min-height', 'calc(var(--spacing) * 24)'],
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['background-color', '#fff'],
          ['color', 'var(--color-gray-900)'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.5'],
          ['resize', 'vertical'],
        ],
      },
    ],
  },
  select: {
    group: 'select',
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['width', '100%'],
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['background-color', '#fff'],
          ['color', 'var(--color-gray-900)'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.4'],
          ['cursor', 'pointer'],
        ],
      },
    ],
  },
  label: {
    rules: [
      {
        declarations: [
          ['display', 'inline-block'],
          ['font-size', 'var(--text-sm)'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['color', 'var(--color-gray-700)'],
        ],
      },
    ],
  },
  checkbox: {
    rules: [
      {
        declarations: [
          ['width', 'calc(var(--spacing) * 4)'],
          ['height', 'calc(var(--spacing) * 4)'],
          ['border-radius', 'var(--radius-sm)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['accent-color', 'var(--color-blue-600)'],
          ['cursor', 'pointer'],
        ],
      },
    ],
  },
  radio: {
    rules: [
      {
        declarations: [
          ['width', 'calc(var(--spacing) * 4)'],
          ['height', 'calc(var(--spacing) * 4)'],
          ['border-radius', '9999px'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['accent-color', 'var(--color-blue-600)'],
          ['cursor', 'pointer'],
        ],
      },
    ],
  },
  avatar: {
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['justify-content', 'center'],
          ['width', 'calc(var(--spacing) * 10)'],
          ['height', 'calc(var(--spacing) * 10)'],
          ['border-radius', '9999px'],
          ['overflow', 'hidden'],
          ['background-color', 'var(--color-gray-200)'],
          ['color', 'var(--color-gray-700)'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['flex-shrink', '0'],
        ],
      },
    ],
  },
  divider: {
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['width', '100%'],
          ['height', '1px'],
          ['background-color', 'var(--color-gray-200)'],
          ['margin-block', 'calc(var(--spacing) * 4)'],
        ],
      },
    ],
  },
  kbd: {
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['justify-content', 'center'],
          ['padding-inline', 'calc(var(--spacing) * 1.5)'],
          ['padding-block', 'calc(var(--spacing) * 0.5)'],
          ['border-radius', 'var(--radius-sm)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['background-color', 'var(--color-gray-100)'],
          ['font-family', 'var(--font-mono)'],
          ['font-size', 'var(--text-xs)'],
          ['color', 'var(--color-gray-800)'],
        ],
      },
    ],
  },
  link: {
    rules: [
      {
        declarations: [
          ['color', 'var(--color-blue-600)'],
          ['text-decoration', 'underline'],
          ['text-underline-offset', '2px'],
          ['cursor', 'pointer'],
        ],
      },
      { suffix: ':hover', declarations: [['color', 'var(--color-blue-800)']] },
    ],
  },
  progress: {
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['width', '100%'],
          ['height', 'calc(var(--spacing) * 2)'],
          ['border-radius', '9999px'],
          ['overflow', 'hidden'],
          ['background-color', 'var(--color-gray-200)'],
          ['accent-color', 'var(--color-blue-600)'],
        ],
      },
    ],
  },
  skeleton: {
    rules: [
      {
        declarations: [
          ['display', 'block'],
          ['border-radius', 'var(--radius-md)'],
          ['background-color', 'var(--color-gray-200)'],
          ['animation', 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'],
        ],
      },
    ],
  },
  tabs: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 1)'],
          ['border-bottom-width', '1px'],
          ['border-bottom-style', 'solid'],
          ['border-bottom-color', 'var(--color-gray-200)'],
        ],
      },
    ],
  },
  tab: {
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['font-size', 'var(--text-sm)'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['color', 'var(--color-gray-600)'],
          ['border-bottom-width', '2px'],
          ['border-bottom-style', 'solid'],
          ['border-bottom-color', 'transparent'],
          ['cursor', 'pointer'],
        ],
      },
      { suffix: ':hover', declarations: [['color', 'var(--color-gray-900)']] },
    ],
  },
  'tab-active': {
    rules: [
      {
        declarations: [
          ['color', 'var(--color-blue-600)'],
          ['border-bottom-color', 'var(--color-blue-600)'],
        ],
      },
    ],
  },
  navbar: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['justify-content', 'space-between'],
          ['gap', 'calc(var(--spacing) * 4)'],
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 3)'],
          ['background-color', '#fff'],
          ['border-bottom-width', '1px'],
          ['border-bottom-style', 'solid'],
          ['border-bottom-color', 'var(--color-gray-200)'],
        ],
      },
    ],
  },
  modal: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['gap', 'calc(var(--spacing) * 4)'],
          ['width', '100%'],
          ['max-width', 'var(--container-lg)'],
          ['padding', 'calc(var(--spacing) * 6)'],
          ['border-radius', 'var(--radius-xl)'],
          ['background-color', '#fff'],
          ['box-shadow', 'var(--shadow-xl)'],
        ],
      },
    ],
  },
  toast: {
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 3)'],
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 3)'],
          ['border-radius', 'var(--radius-lg)'],
          ['background-color', 'var(--color-gray-900)'],
          ['color', '#fff'],
          ['font-size', 'var(--text-sm)'],
          ['box-shadow', 'var(--shadow-lg)'],
        ],
      },
    ],
  },
  stat: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['gap', 'calc(var(--spacing) * 1)'],
          ['padding', 'calc(var(--spacing) * 4)'],
          ['border-radius', 'var(--radius-lg)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['background-color', '#fff'],
        ],
      },
    ],
  },
  hero: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['align-items', 'center'],
          ['justify-content', 'center'],
          ['gap', 'calc(var(--spacing) * 6)'],
          ['padding-inline', 'calc(var(--spacing) * 6)'],
          ['padding-block', 'calc(var(--spacing) * 16)'],
          ['text-align', 'center'],
        ],
      },
    ],
  },
  tag: {
    group: 'tag',
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 1)'],
          ['padding-inline', 'calc(var(--spacing) * 2)'],
          ['padding-block', 'calc(var(--spacing) * 0.5)'],
          ['border-radius', 'var(--radius-sm)'],
          ['background-color', 'var(--color-gray-100)'],
          ['color', 'var(--color-gray-700)'],
          ['font-size', 'var(--text-xs)'],
          ['font-weight', 'var(--font-weight-medium)'],
        ],
      },
    ],
  },
  chip: {
    group: 'chip',
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 1.5)'],
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['padding-block', 'calc(var(--spacing) * 1)'],
          ['border-radius', '9999px'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-300)'],
          ['background-color', '#fff'],
          ['color', 'var(--color-gray-800)'],
          ['font-size', 'var(--text-xs)'],
          ['font-weight', 'var(--font-weight-medium)'],
        ],
      },
    ],
  },
  toggle: {
    rules: [
      {
        declarations: [
          ['display', 'inline-block'],
          ['width', 'calc(var(--spacing) * 11)'],
          ['height', 'calc(var(--spacing) * 6)'],
          ['border-radius', '9999px'],
          ['background-color', 'var(--color-gray-300)'],
          ['cursor', 'pointer'],
          ['transition-property', 'background-color'],
          ['transition-duration', 'var(--default-transition-duration)'],
          ['transition-timing-function', 'var(--default-transition-timing-function)'],
        ],
      },
    ],
  },
  spinner: {
    rules: [
      {
        declarations: [
          ['display', 'inline-block'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', '9999px'],
          ['border-width', '2px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['border-top-color', 'currentcolor'],
          ['animation', 'spin 1s linear infinite'],
        ],
      },
    ],
  },
  tooltip: {
    rules: [
      {
        declarations: [
          ['display', 'inline-block'],
          ['padding-inline', 'calc(var(--spacing) * 2.5)'],
          ['padding-block', 'calc(var(--spacing) * 1)'],
          ['border-radius', 'var(--radius-md)'],
          ['background-color', 'var(--color-gray-900)'],
          ['color', '#fff'],
          ['font-size', 'var(--text-xs)'],
          ['line-height', '1.4'],
          ['box-shadow', 'var(--shadow-md)'],
        ],
      },
    ],
  },
  'data-table': {
    rules: [
      {
        declarations: [
          ['width', '100%'],
          ['border-collapse', 'collapse'],
          ['text-align', 'left'],
          ['font-size', 'var(--text-sm)'],
        ],
      },
    ],
  },
  breadcrumb: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['flex-wrap', 'wrap'],
          ['gap', 'calc(var(--spacing) * 2)'],
          ['font-size', 'var(--text-sm)'],
          ['color', 'var(--color-gray-600)'],
        ],
      },
    ],
  },
  pagination: {
    rules: [
      {
        declarations: [
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['gap', 'calc(var(--spacing) * 1)'],
        ],
      },
    ],
  },
  dropdown: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['min-width', 'calc(var(--spacing) * 44)'],
          ['padding', 'calc(var(--spacing) * 1)'],
          ['border-radius', 'var(--radius-lg)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['background-color', '#fff'],
          ['box-shadow', 'var(--shadow-lg)'],
        ],
      },
    ],
  },
  drawer: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['width', '100%'],
          ['max-width', 'var(--container-sm)'],
          ['height', '100%'],
          ['padding', 'calc(var(--spacing) * 6)'],
          ['background-color', '#fff'],
          ['box-shadow', 'var(--shadow-xl)'],
        ],
      },
    ],
  },
  accordion: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['border-radius', 'var(--radius-lg)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
          ['overflow', 'hidden'],
        ],
      },
    ],
  },
  fieldset: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['gap', 'calc(var(--spacing) * 2)'],
          ['padding', 'calc(var(--spacing) * 4)'],
          ['border-radius', 'var(--radius-md)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-gray-200)'],
        ],
      },
    ],
  },
  footer: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-wrap', 'wrap'],
          ['align-items', 'center'],
          ['justify-content', 'space-between'],
          ['gap', 'calc(var(--spacing) * 4)'],
          ['padding-inline', 'calc(var(--spacing) * 6)'],
          ['padding-block', 'calc(var(--spacing) * 8)'],
          ['border-top-width', '1px'],
          ['border-top-style', 'solid'],
          ['border-top-color', 'var(--color-gray-200)'],
          ['color', 'var(--color-gray-600)'],
          ['font-size', 'var(--text-sm)'],
        ],
      },
    ],
  },
  banner: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['align-items', 'center'],
          ['justify-content', 'space-between'],
          ['gap', 'calc(var(--spacing) * 4)'],
          ['padding-inline', 'calc(var(--spacing) * 4)'],
          ['padding-block', 'calc(var(--spacing) * 2.5)'],
          ['background-color', 'var(--color-blue-600)'],
          ['color', '#fff'],
          ['font-size', 'var(--text-sm)'],
        ],
      },
    ],
  },
  empty: {
    rules: [
      {
        declarations: [
          ['display', 'flex'],
          ['flex-direction', 'column'],
          ['align-items', 'center'],
          ['justify-content', 'center'],
          ['gap', 'calc(var(--spacing) * 3)'],
          ['padding', 'calc(var(--spacing) * 12)'],
          ['text-align', 'center'],
          ['color', 'var(--color-gray-500)'],
        ],
      },
    ],
  },
};

export function componentNames(): string[] {
  return Object.keys(COMPONENTS);
}
