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

/**
 * A filled button on hover: nearer to the text of the page, so away from light text on the fill. That is not right
 * for every fill (black would not change), so a theme can say another colour in `--btn-<role>-hover`.
 */
const hoverFill = (role: string) => `color-mix(in oklab, var(--color-${role}) 85%, var(--color-ink))`;

/** The pointed corner of a round control, as in the ui package: none in a theme whose corners are all the same. */
const drop = (round: string) =>
  `min(${round}, calc(var(--radius-corner) + max(0px, var(--radius-corner) - var(--radius-control) + 0.01px) * 9999))`;

/** What changes in a built-in component for people who chose something in their system. */
export const IN_MEDIA: Record<string, ComponentRule & { media: string }> = {
  spinner: {
    media: '(prefers-reduced-motion: reduce)',
    suffix: '::before',
    declarations: [['animation-duration', '3s']],
  },
  // A system with its own colours takes a drawn arrow away. The browser's own arrow stays.
  select: { media: '(forced-colors: active)', declarations: [['appearance', 'auto']] },
};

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
          ['border-radius', 'var(--radius-control)'],
          ['border-end-end-radius', 'var(--radius-corner)'],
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
          ['background-color', 'var(--color-soft)'],
          ['color', 'var(--color-ink)'],
          ['transition-property', 'color, background-color, border-color, box-shadow, opacity'],
          ['transition-duration', 'var(--default-transition-duration)'],
          ['transition-timing-function', 'var(--default-transition-timing-function)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-line)']] },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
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
          ['background-color', 'var(--color-primary)'],
          ['color', 'var(--color-on-primary)'],
        ],
      },
      {
        suffix: ':hover',
        declarations: [['background-color', `var(--btn-primary-hover, ${hoverFill('primary')})`]],
      },
    ],
  },
  'btn-secondary': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-quiet)'],
          ['color', 'var(--color-canvas)'],
        ],
      },
      {
        suffix: ':hover',
        declarations: [['background-color', hoverFill('quiet')]],
      },
    ],
  },
  'btn-danger': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-danger)'],
          ['color', 'var(--color-on-danger)'],
        ],
      },
      {
        suffix: ':hover',
        declarations: [['background-color', `var(--btn-danger-hover, ${hoverFill('danger')})`]],
      },
    ],
  },
  'btn-outline': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'transparent'],
          ['border-color', 'var(--color-edge)'],
          ['color', 'var(--color-ink)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-soft)']] },
    ],
  },
  'btn-ghost': {
    group: 'btn-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'transparent'],
          ['border-color', 'transparent'],
          ['color', 'var(--color-ink)'],
        ],
      },
      { suffix: ':hover', declarations: [['background-color', 'var(--color-soft)']] },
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
          ['border-radius', 'var(--radius-panel)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-line)'],
          ['background-color', 'var(--color-surface)'],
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
          ['color', 'var(--color-ink)'],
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
          ['background-color', 'var(--color-soft)'],
          ['color', 'var(--color-ink)'],
        ],
      },
    ],
  },
  'badge-primary': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-primary)'],
          ['color', 'var(--color-on-primary)'],
        ],
      },
    ],
  },
  'badge-success': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-success)'],
          ['color', 'var(--color-on-success)'],
        ],
      },
    ],
  },
  'badge-warning': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-warning)'],
          ['color', 'var(--color-on-warning)'],
        ],
      },
    ],
  },
  'badge-danger': {
    group: 'badge-variant',
    rules: [
      {
        declarations: [
          ['background-color', 'var(--color-danger)'],
          ['color', 'var(--color-on-danger)'],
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
          ['border-color', 'var(--color-edge)'],
          ['color', 'var(--color-ink)'],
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
          ['border-color', 'var(--color-line)'],
          ['background-color', 'var(--color-soft)'],
          ['color', 'var(--color-ink)'],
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
          ['border-color', 'color-mix(in oklab, var(--color-info-text) 25%, transparent)'],
          ['background-color', 'var(--color-info-soft)'],
          ['color', 'var(--color-info-text)'],
        ],
      },
    ],
  },
  'alert-success': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'color-mix(in oklab, var(--color-success-text) 25%, transparent)'],
          ['background-color', 'var(--color-success-soft)'],
          ['color', 'var(--color-success-text)'],
        ],
      },
    ],
  },
  'alert-warning': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'color-mix(in oklab, var(--color-warning-text) 25%, transparent)'],
          ['background-color', 'var(--color-warning-soft)'],
          ['color', 'var(--color-warning-text)'],
        ],
      },
    ],
  },
  'alert-danger': {
    group: 'alert-variant',
    rules: [
      {
        declarations: [
          ['border-color', 'color-mix(in oklab, var(--color-danger-text) 25%, transparent)'],
          ['background-color', 'var(--color-danger-soft)'],
          ['color', 'var(--color-danger-text)'],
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
          ['border-radius', 'var(--radius-control)'],
          ['border-end-end-radius', 'var(--radius-corner)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          ['color', 'var(--color-ink)'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.4'],
        ],
      },
      {
        suffix: ':focus',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '0'],
          ['border-color', 'var(--color-ring)'],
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
    rules: [{ declarations: [['border-color', 'var(--color-danger)']] }],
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
          ['border-radius', 'var(--radius-control)'],
          ['border-end-end-radius', 'var(--radius-corner)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          ['color', 'var(--color-ink)'],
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
          ['appearance', 'none'],
          ['display', 'block'],
          ['width', '100%'],
          ['padding-inline', 'calc(var(--spacing) * 3) calc(var(--spacing) * 9)'],
          ['padding-block', 'calc(var(--spacing) * 2)'],
          ['border-radius', 'var(--radius-control)'],
          ['border-end-end-radius', 'var(--radius-corner)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          [
            'background-image',
            'linear-gradient(45deg, transparent 43%, var(--color-quiet) 43% 57%, transparent 57%), linear-gradient(-45deg, transparent 43%, var(--color-quiet) 43% 57%, transparent 57%)',
          ],
          ['background-repeat', 'no-repeat'],
          ['background-size', '6px 6px'],
          ['background-position', 'right 17px center, right 12px center'],
          ['color', 'var(--color-ink)'],
          ['font-size', 'var(--text-sm)'],
          ['line-height', '1.4'],
          ['cursor', 'pointer'],
        ],
      },
      {
        suffix: ':dir(rtl)',
        declarations: [['background-position', 'left 12px center, left 17px center']],
      },
      {
        // A list in view has no arrow.
        suffix: ':is([multiple], [size])',
        declarations: [
          ['padding-inline', 'calc(var(--spacing) * 3)'],
          ['background-image', 'none'],
        ],
      },
      {
        suffix: ':focus',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '0'],
          ['border-color', 'var(--color-ring)'],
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
  label: {
    rules: [
      {
        declarations: [
          ['display', 'inline-block'],
          ['font-size', 'var(--text-sm)'],
          ['font-weight', 'var(--font-weight-medium)'],
          ['color', 'var(--color-ink)'],
        ],
      },
    ],
  },
  checkbox: {
    rules: [
      {
        declarations: [
          ['appearance', 'none'],
          ['flex-shrink', '0'],
          ['vertical-align', 'middle'],
          ['display', 'inline-grid'],
          ['place-items', 'center'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', 'min(6px, var(--radius-control))'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          ['cursor', 'pointer'],
          ['print-color-adjust', 'exact'],
        ],
      },
      {
        suffix: ':is(:checked, :indeterminate)',
        declarations: [
          ['border-color', 'var(--color-primary)'],
          ['background-color', 'var(--color-primary)'],
          ['border-end-end-radius', 'min(6px, var(--radius-corner))'],
        ],
      },
      {
        // The tick is a border, so it stays where the system chooses the colours.
        suffix: ':checked::before',
        declarations: [
          ['content', '""'],
          ['width', '35%'],
          ['height', '65%'],
          ['margin-top', '-15%'],
          ['border', 'solid var(--color-on-primary)'],
          ['border-width', '0 2px 2px 0'],
          ['rotate', '45deg'],
        ],
      },
      {
        suffix: ':indeterminate::before',
        declarations: [
          ['content', '""'],
          ['width', '55%'],
          ['height', '0'],
          ['margin-top', '0'],
          ['border', 'solid var(--color-on-primary)'],
          ['border-width', '2px 0 0'],
          ['rotate', 'none'],
        ],
      },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '2px'],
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
  radio: {
    rules: [
      {
        declarations: [
          ['appearance', 'none'],
          ['flex-shrink', '0'],
          ['vertical-align', 'middle'],
          ['display', 'inline-grid'],
          ['place-items', 'center'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', 'calc(var(--spacing) * 2.5)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          ['cursor', 'pointer'],
          ['print-color-adjust', 'exact'],
        ],
      },
      {
        suffix: ':checked',
        declarations: [
          ['border-color', 'var(--color-primary)'],
          ['background-color', 'var(--color-primary)'],
          ['border-end-end-radius', drop('calc(var(--spacing) * 2.5)')],
        ],
      },
      {
        suffix: ':checked::before',
        declarations: [
          ['content', '""'],
          ['border', '4px solid var(--color-on-primary)'],
          ['border-radius', '9999px'],
        ],
      },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '2px'],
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
  range: {
    group: 'range',
    rules: [
      {
        declarations: [
          ['appearance', 'none'],
          ['display', 'block'],
          ['width', '100%'],
          ['min-width', '0'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', '9999px'],
          ['background', 'none'],
          ['overflow', 'hidden'],
          ['cursor', 'pointer'],
          ['--range-start', 'var(--color-primary)'],
          ['--range-end', 'var(--color-line)'],
        ],
      },
      {
        suffix: ':dir(rtl)',
        declarations: [
          ['--range-start', 'var(--color-line)'],
          ['--range-end', 'var(--color-primary)'],
        ],
      },
      {
        // Its border image is the line: filled before the handle, empty after it. The input cuts it off.
        suffix: '::-webkit-slider-thumb',
        declarations: [
          ['box-sizing', 'border-box'],
          ['appearance', 'none'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', '9999px'],
          ['border', '0'],
          [
            'border-image',
            'linear-gradient(90deg, var(--range-start) 50%, var(--range-end) 0) 0 1 / calc(50% - 3px) 100vw / 0 100vw',
          ],
          ['background-color', 'var(--color-surface)'],
          ['box-shadow', 'inset 0 0 0 2px var(--color-primary)'],
          // A system with its own colours would take the handle away.
          ['forced-color-adjust', 'none'],
        ],
      },
      {
        suffix: '::-moz-range-thumb',
        declarations: [
          ['box-sizing', 'border-box'],
          ['appearance', 'none'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['border-radius', '9999px'],
          ['border', '0'],
          [
            'border-image',
            'linear-gradient(90deg, var(--range-start) 50%, var(--range-end) 0) 0 1 / calc(50% - 3px) 100vw / 0 100vw',
          ],
          ['background-color', 'var(--color-surface)'],
          ['box-shadow', 'inset 0 0 0 2px var(--color-primary)'],
          // A system with its own colours would take the handle away.
          ['forced-color-adjust', 'none'],
        ],
      },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '2px'],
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
          ['background-color', 'var(--color-line)'],
          ['color', 'var(--color-ink)'],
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
          ['background-color', 'var(--color-line)'],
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
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-soft)'],
          ['font-family', 'var(--font-mono)'],
          ['font-size', 'var(--text-xs)'],
          ['color', 'var(--color-ink)'],
        ],
      },
    ],
  },
  link: {
    rules: [
      {
        declarations: [
          ['color', 'var(--color-primary-text)'],
          ['text-decoration', 'underline'],
          ['text-underline-offset', '2px'],
          ['cursor', 'pointer'],
        ],
      },
      {
        suffix: ':hover',
        declarations: [['color', 'color-mix(in oklab, var(--color-primary-text) 75%, var(--color-ink))']],
      },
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
          ['background-color', 'var(--color-line)'],
          ['accent-color', 'var(--color-primary)'],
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
          ['background-color', 'var(--color-line)'],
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
          ['border-bottom-color', 'var(--color-line)'],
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
          ['color', 'var(--color-quiet)'],
          ['border-bottom-width', '2px'],
          ['border-bottom-style', 'solid'],
          ['border-bottom-color', 'transparent'],
          ['cursor', 'pointer'],
        ],
      },
      { suffix: ':hover', declarations: [['color', 'var(--color-ink)']] },
    ],
  },
  'tab-active': {
    rules: [
      {
        declarations: [
          ['color', 'var(--color-primary-text)'],
          ['border-bottom-color', 'var(--color-primary-text)'],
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
          ['background-color', 'var(--color-surface)'],
          ['border-bottom-width', '1px'],
          ['border-bottom-style', 'solid'],
          ['border-bottom-color', 'var(--color-line)'],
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
          ['background-color', 'var(--color-surface)'],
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
          ['border-radius', 'var(--radius-panel)'],
          ['background-color', 'var(--color-ink)'],
          ['color', 'var(--color-canvas)'],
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
          ['border-radius', 'var(--radius-panel)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-line)'],
          ['background-color', 'var(--color-surface)'],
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
          ['background-color', 'var(--color-soft)'],
          ['color', 'var(--color-ink)'],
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
          ['border-color', 'var(--color-edge)'],
          ['background-color', 'var(--color-surface)'],
          ['color', 'var(--color-ink)'],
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
          ['appearance', 'none'],
          ['flex-shrink', '0'],
          ['vertical-align', 'middle'],
          ['display', 'inline-flex'],
          ['align-items', 'center'],
          ['width', 'calc(var(--spacing) * 10)'],
          ['height', 'calc(var(--spacing) * 6)'],
          ['padding', '2px'],
          // Seen only where the system chooses the colours.
          ['border', '1px solid transparent'],
          ['border-radius', 'calc(var(--spacing) * 3)'],
          ['background-color', 'var(--color-edge)'],
          ['cursor', 'pointer'],
          ['print-color-adjust', 'exact'],
          ['transition-property', 'background-color'],
          ['transition-duration', 'var(--default-transition-duration)'],
          ['transition-timing-function', 'var(--default-transition-timing-function)'],
        ],
      },
      {
        // The knob is a border, so it stays where the system chooses the colours.
        suffix: '::before',
        declarations: [
          ['content', '""'],
          ['height', '100%'],
          ['aspect-ratio', '1'],
          ['border', 'calc(var(--spacing) * 2.25) solid var(--color-surface)'],
          ['border-radius', 'calc(var(--spacing) * 2.25)'],
        ],
      },
      {
        suffix: ':checked',
        declarations: [
          ['border-end-end-radius', drop('calc(var(--spacing) * 3)')],
          ['background-color', 'var(--color-primary)'],
        ],
      },
      {
        suffix: ':checked::before',
        declarations: [
          ['margin-inline-start', 'auto'],
          ['border-color', 'var(--color-on-primary)'],
          ['border-end-end-radius', drop('calc(var(--spacing) * 2.25)')],
        ],
      },
      {
        suffix: ':focus-visible',
        declarations: [
          ['outline', '2px solid var(--color-ring)'],
          ['outline-offset', '2px'],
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
  spinner: {
    rules: [
      {
        declarations: [
          // A still drop, 20% of the text colour. The mask leaves its edge, as thick as the padding.
          ['display', 'inline-block'],
          ['position', 'relative'],
          ['width', 'calc(var(--spacing) * 5)'],
          ['height', 'calc(var(--spacing) * 5)'],
          ['padding', 'calc(var(--spacing) * 0.6)'],
          ['overflow', 'hidden'],
          ['border-radius', '50%'],
          ['border-end-end-radius', '20%'],
          ['background-color', 'color-mix(in oklab, currentcolor 20%, transparent)'],
          ['mask', 'linear-gradient(black 0 0) content-box exclude, linear-gradient(black 0 0)'],
        ],
      },
      {
        // The part that runs around it.
        suffix: '::before',
        declarations: [
          ['content', '""'],
          ['position', 'absolute'],
          ['inset', '-25%'],
          ['background-image', 'conic-gradient(currentcolor 28%, transparent 0)'],
          ['animation', 'spin 1.1s linear infinite'],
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
          ['background-color', 'var(--color-ink)'],
          ['color', 'var(--color-canvas)'],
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
          ['color', 'var(--color-quiet)'],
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
          ['border-radius', 'var(--radius-panel)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-line)'],
          ['background-color', 'var(--color-surface)'],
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
          ['background-color', 'var(--color-surface)'],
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
          ['border-radius', 'var(--radius-panel)'],
          ['border-width', '1px'],
          ['border-style', 'solid'],
          ['border-color', 'var(--color-line)'],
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
          ['border-color', 'var(--color-line)'],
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
          ['border-top-color', 'var(--color-line)'],
          ['color', 'var(--color-quiet)'],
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
          ['background-color', 'var(--color-primary)'],
          ['color', 'var(--color-on-primary)'],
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
          ['color', 'var(--color-quiet)'],
        ],
      },
    ],
  },
};

export function componentNames(): string[] {
  return Object.keys(COMPONENTS);
}
