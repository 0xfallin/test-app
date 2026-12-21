import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Tailwind entry imports unlayered theme + utilities only (no preflight)', () => {
  const css = fs.readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
  assert.match(css, /@import\s+["']tailwindcss\/theme\.css["']\s*;/);
  assert.match(css, /@import\s+["']tailwindcss\/utilities\.css["']\s*;/);
  assert.doesNotMatch(css, /tailwindcss\/utilities\.css["']\s+layer\(/);
  assert.doesNotMatch(css, /preflight/i);
  assert.doesNotMatch(css, /@import\s+["']tailwindcss["']/);
});
