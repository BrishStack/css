import { expect, test } from 'vitest';
import * as css from '../src/index.js';

test('the entry exports compile', () => {
  expect(typeof css.compile).toBe('function');
});
