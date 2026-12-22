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

test('the data deletion page says how to delete a report, in both languages', () => {
  const page = fs.readFileSync(path.join(import.meta.dirname, '..', 'delete-data.html'), 'utf8');
  const cut = page.indexOf('id="doc-en"');
  for (const [half, telegram, days] of [[page.slice(0, cut), 'تيليجرام', '١٨٠ يومًا'], [page.slice(cut), 'Telegram', '180 days']]) {
    // Once in the steps, once in the table.
    assert.ok(half.split(telegram).length >= 3, telegram);
    assert.ok(half.includes(days), days);
  }
  assert.doesNotMatch(page, /The only thing that leaves your device|الشيء الوحيد الذي يغادر جهازك/);
});
