import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const client = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8');

test('unselected compact event labels occupy the full bar content width instead of shrink-to-fit', () => {
  // Regression: an auto-width flex label with a percentage max-width could resolve to the
  // intrinsic text width minus subpixel rounding and show an ellipsis while unselected.
  // The focused absolute label keeps its measured width and edge-fallback geometry.
  assert.match(client, /\.dsn-event-label \{ display: block; flex: 1 1 auto; width: 100%; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; \}/);
  assert.match(client, /\.dsn-event-bar\.is-compact \{ padding-inline: 3px; \}/);
  assert.match(client, /\.dsn-event-bar\.is-day-focused \.dsn-event-label \{[\s\S]*?width: var\(--dsn-focus-width, 100%\);/);
});
