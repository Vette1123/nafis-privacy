// The policy's "Last updated" is written three times: Arabic, English and the JSON-LD search engines read.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

test('the policy gives one date in both languages and in its JSON-LD', () => {
  const html = fs.readFileSync(path.join(import.meta.dirname, '..', 'index.html'), 'utf8');
  const dates = [...html.matchAll(/"dateModified": "([^"]+)"|<time datetime="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
  assert.equal(dates.length, 3);
  assert.equal(new Set(dates).size, 1, dates.join(', '));
});
