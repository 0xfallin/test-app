import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const tokens = fs.readFileSync(new URL('../app/styles/tokens.css', import.meta.url), 'utf8');
const globals = fs.readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');

test('tokens define migrated Geist font faces and keep /orig/fonts URLs', () => {
  assert.match(tokens, /font-family:\s*Geist\b/);
  assert.match(tokens, /font-family:\s*Geist Mono\b/);
  assert.match(tokens, /url\(\/orig\/fonts\/22a5144ee8d83bca-s\.p\.woff2\)/);
  assert.match(tokens, /url\(\/orig\/fonts\/7d4881bb7e1bf84d-s\.p\.woff2\)/);
});

test('tokens map EmotradeX variables into inline Tailwind theme', () => {
  assert.match(globals, /@import\s+["']\.\/styles\/tokens\.css["']/);
  assert.match(globals, /@theme\s+inline\s*\{/);
  assert.match(globals, /@custom-variant\s+dark\s+\(&:where\(\[data-theme=dark\],\s*\[data-theme=dark\]\s*\*\)\);/);
  for (const key of ['--color-ink', '--color-surface', '--color-muted', '--color-violet', '--radius-card', '--shadow-card', '--ease-spring']) {
    assert.ok(globals.includes(key), `missing ${key}`);
  }
});

test('tokens do not import preflight', () => {
  assert.doesNotMatch(tokens, /preflight/i);
});
