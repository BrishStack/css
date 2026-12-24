import { describe, expect, it } from 'vitest';
import { bx, variants } from '../src/merge.js';

describe('bx()', () => {
  it('joins strings, numbers, arrays, objects, and ignores falsy values', () => {
    expect(bx()).toBe('');
    expect(bx('')).toBe('');
    expect(bx(null, undefined, false, '')).toBe('');
    expect(bx('flex', 'items-center')).toBe('flex items-center');
    expect(bx(['flex', ['items-center', false && 'hidden']])).toBe('flex items-center');
    expect(bx('btn', { 'text-white': true, 'bg-chili-500': false, 'px-8': 1 })).toBe('btn text-white px-8');
    expect(bx('  flex   items-center  ')).toBe('flex items-center');
  });

  it('resolves exact property conflicts with last class winning', () => {
    expect(bx('p-2', 'p-4')).toBe('p-4');
    expect(bx('text-sm', 'text-lg')).toBe('text-lg');
    expect(bx('bg-chili-500', 'bg-cobalt-500')).toBe('bg-cobalt-500');
    expect(bx('text-chili-500', 'text-cobalt-500')).toBe('text-cobalt-500');
    expect(bx('flex', 'grid')).toBe('grid');
    expect(bx('font-normal', 'font-bold')).toBe('font-bold');
    expect(bx('rounded-sm', 'rounded-lg')).toBe('rounded-lg');
    expect(bx('w-4', 'w-full')).toBe('w-full');
    expect(bx('h-4', 'h-screen')).toBe('h-screen');
    expect(bx('opacity-50', 'opacity-100')).toBe('opacity-100');
    expect(bx('z-10', 'z-50')).toBe('z-50');
    expect(bx('flex-row', 'flex-col')).toBe('flex-col');
    expect(bx('justify-start', 'justify-between')).toBe('justify-between');
    expect(bx('items-start', 'items-center')).toBe('items-center');
    expect(bx('hidden', 'block')).toBe('block');
  });

  it('keeps non-conflicting utilities', () => {
    expect(bx('text-sm', 'text-chili-500')).toBe('text-sm text-chili-500');
    expect(bx('p-4', 'm-2', 'bg-cobalt-500', 'text-white')).toBe('p-4 m-2 bg-cobalt-500 text-white');
    expect(bx('w-4', 'h-8')).toBe('w-4 h-8');
    expect(bx('text-sm', 'leading-tight')).toBe('text-sm leading-tight');
    expect(bx('leading-tight', 'text-sm')).toBe('text-sm');
  });

  it('handles shorthand / longhand subsumption', () => {
    expect(bx('px-2', 'p-4')).toBe('p-4');
    expect(bx('py-2', 'p-4')).toBe('p-4');
    expect(bx('pt-2', 'py-4')).toBe('py-4');
    expect(bx('p-4', 'px-2')).toBe('p-4 px-2');
    expect(bx('mx-2', 'm-4')).toBe('m-4');
    expect(bx('m-4', 'mt-2')).toBe('m-4 mt-2');
    expect(bx('rounded-t-md', 'rounded-lg')).toBe('rounded-lg');
    expect(bx('rounded-lg', 'rounded-t-md')).toBe('rounded-lg rounded-t-md');
    expect(bx('gap-x-2', 'gap-4')).toBe('gap-4');
    expect(bx('gap-4', 'gap-x-2')).toBe('gap-4 gap-x-2');
    expect(bx('inset-x-2', 'inset-4')).toBe('inset-4');
    expect(bx('overflow-x-auto', 'overflow-hidden')).toBe('overflow-hidden');
  });

  it('scopes conflicts by variant and handles variant order', () => {
    expect(bx('md:p-2', 'p-4')).toBe('md:p-2 p-4');
    expect(bx('md:p-2', 'md:p-4')).toBe('md:p-4');
    expect(bx('hover:bg-chili-500', 'hover:bg-cobalt-500')).toBe('hover:bg-cobalt-500');
    expect(bx('hover:bg-chili-500', 'focus:bg-cobalt-500')).toBe('hover:bg-chili-500 focus:bg-cobalt-500');
    expect(bx('hover:focus:bg-chili-500', 'focus:hover:bg-cobalt-500')).toBe('focus:hover:bg-cobalt-500');
    expect(bx('dark:bg-black', 'bg-white')).toBe('dark:bg-black bg-white');
  });

  it('respects !important precedence', () => {
    expect(bx('p-2!', 'p-4')).toBe('p-2! p-4');
    expect(bx('p-2', 'p-4!')).toBe('p-4!');
    expect(bx('p-2!', 'p-4!')).toBe('p-4!');
  });

  it('resolves component modifier conflicts while keeping utilities', () => {
    expect(bx('btn', 'btn-sm', 'btn-lg')).toBe('btn btn-lg');
    expect(bx('btn', 'btn-primary', 'btn-outline')).toBe('btn btn-outline');
    expect(bx('btn', 'btn-primary', 'px-8')).toBe('btn btn-primary px-8');
    expect(bx('card', 'card-body', 'p-8')).toBe('card card-body p-8');
    expect(bx('badge', 'badge-primary', 'badge-danger')).toBe('badge badge-danger');
    expect(bx('input', 'input-sm', 'input-lg')).toBe('input input-lg');
  });

  it('preserves unknown custom classes', () => {
    expect(bx('my-custom-class', 'p-2', 'p-4', 'other')).toBe('my-custom-class p-4 other');
  });

  it('handles arbitrary values, negatives, fractions, border width/color, and transforms', () => {
    expect(bx('w-1/2', 'w-[37px]')).toBe('w-[37px]');
    expect(bx('p-[10px]', 'p-4')).toBe('p-4');
    expect(bx('-mt-2', 'mt-4')).toBe('mt-4');
    expect(bx('border-2', 'border-chili-500')).toBe('border-2 border-chili-500');
    expect(bx('border-2', 'border-4', 'border-chili-500', 'border-cobalt-500')).toBe('border-4 border-cobalt-500');
    expect(bx('top-0', 'inset-4')).toBe('inset-4');
    expect(bx('inset-4', 'top-0')).toBe('inset-4 top-0');
    expect(bx('rotate-45', 'rotate-90')).toBe('rotate-90');
    expect(bx('scale-95', 'scale-110')).toBe('scale-110');
    expect(bx('grid-cols-2', 'grid-cols-4')).toBe('grid-cols-4');
  });
});

describe('variants()', () => {
  const button = variants({
    base: 'btn',
    variants: {
      intent: {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        ghost: 'btn-ghost',
      },
      size: {
        sm: 'btn-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'btn-lg',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    compoundVariants: [
      { intent: 'primary', size: 'lg', class: 'font-bold' },
      { intent: ['secondary', 'ghost'], size: 'sm', className: 'tracking-wide' },
    ],
    defaultVariants: {
      intent: 'primary',
      size: 'md',
    },
  });

  it('applies base and defaultVariants when called with no props', () => {
    expect(button()).toBe('btn btn-primary px-4 py-2 text-sm');
  });

  it('overrides defaults and merges trailing class / className via bx()', () => {
    expect(button({ intent: 'ghost', size: 'lg' })).toBe('btn btn-ghost btn-lg');
    expect(button({ size: 'md', class: 'px-8 text-lg' })).toBe('btn btn-primary py-2 px-8 text-lg');
    expect(button({ className: 'btn-outline' })).toBe('btn px-4 py-2 text-sm btn-outline');
    expect(button({ intent: null })).toBe('btn px-4 py-2 text-sm');
    expect(button({ intent: undefined })).toBe('btn btn-primary px-4 py-2 text-sm');
  });

  it('applies compoundVariants for single and array matches', () => {
    expect(button({ size: 'lg' })).toBe('btn btn-primary btn-lg font-bold');
    expect(button({ intent: 'secondary', size: 'sm' })).toBe('btn btn-secondary btn-sm tracking-wide');
    expect(button({ intent: 'ghost', size: 'sm' })).toBe('btn btn-ghost btn-sm tracking-wide');
    expect(button({ intent: 'primary', size: 'sm' })).toBe('btn btn-primary btn-sm');
  });

  it('supports empty variants config', () => {
    const box = variants({ base: 'flex p-2' });
    expect(box({ class: 'p-4' })).toBe('flex p-4');
  });
});

describe('names from an app theme', () => {
  it.each([
    [['bg-surface', 'bg-brand'], 'bg-brand'],
    [['bg-brand', 'bg-red-500'], 'bg-red-500'],
    [['hover:bg-ink', 'hover:bg-brand/50'], 'hover:bg-brand/50'],
    [['text-sm text-ink', 'text-brand'], 'text-sm text-brand'],
    [['rounded-xl', 'rounded-card'], 'rounded-card'],
    [['rounded-card', 'rounded-ee-tip'], 'rounded-card rounded-ee-tip'],
    [['border border-line', 'border-brand'], 'border border-brand'],
    [['shadow-lg', 'shadow-pop'], 'shadow-pop'],
    [['flex my-class', 'other-class grid'], 'my-class other-class grid'],
  ])('merges %j', (input, out) => {
    expect(bx(...input)).toBe(out);
  });
});
