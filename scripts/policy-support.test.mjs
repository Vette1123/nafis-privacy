// The app sends reports ("Contact us") to a private Telegram group since 1.49.0. Both languages
// must say what is sent, where it goes, and when it is deleted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const html = fs.readFileSync(path.join(import.meta.dirname, '..', 'index.html'), 'utf8');
const [ar, en] = [html.slice(0, html.indexOf('id="en-1"')), html.slice(html.indexOf('id="en-1"'))];

test('the policy discloses reports, Telegram and the retention in English and Arabic', () => {
  for (const [half, telegram, days] of [[ar, 'تيليجرام', '١٨٠ يومًا'], [en, 'Telegram', '180 days']]) {
    assert.ok(half.includes(telegram), telegram);
    // Once where it is sent, once under retention.
    assert.ok(half.split(days).length >= 3, days);
  }
});

test('the photo section does not deny the screenshots a person attaches', () => {
  assert.doesNotMatch(html, /<strong>Photos are never uploaded/);
  assert.doesNotMatch(html, /<strong>الصور لا تُرفع/);
});
