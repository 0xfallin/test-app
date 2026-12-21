import test from 'node:test';
import assert from 'node:assert/strict';
import { cn } from '../lib/utils.js';

test('cn merges conflicting Tailwind utilities and ignores falsy values', () => {
  assert.equal(cn('px-2 py-1', false && 'hidden', undefined, null, 'px-4'), 'py-1 px-4');
  assert.equal(cn('text-sm', { 'font-bold': true, 'font-light': false }), 'text-sm font-bold');
});
