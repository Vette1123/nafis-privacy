// 6 Dec 2026: the policy still said "no accounts, no server of ours" and "no push token is sent",
// while 1.47 shipped Google/Apple sign-in, cloud backup, shared vaults, server alerts, RevenueCat
// and an App Lock on biometrics. Both languages must disclose them, and the old claims stay gone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const html = fs.readFileSync(path.join(import.meta.dirname, '..', 'index.html'), 'utf8');
const [ar, en] = html.split('<!-- ================================ ENGLISH');

test('the policy no longer claims there are no accounts, no server or no push token', () => {
  for (const gone of [
    'No accounts, no ads',
    'no device push token is sent to',
    'any future iOS release',
    'لا توجد حسابات، ولا إعلانات',
    'لا يوجد\n          إشعار دفع من خادم',
    'وأي إصدار مستقبلي على iOS',
  ])
    assert.ok(!html.includes(gone), `still says: ${gone}`);
});

test('both languages disclose the Pro account, its server data, purchases and biometrics', () => {
  const want = {
    en: ['Nafis Pro: account, cloud backup and shared vaults', 'nafis-api.boogado.workers.dev', 'api.revenuecat.com', 'Biometrics (fingerprint or face)', 'TomTom, Foursquare and Geoapify', 'push token and your target-price rules'],
    ar: ['نفيس Pro: الحساب والنسخ السحابي والخزنات المشتركة', 'nafis-api.boogado.workers.dev', 'api.revenuecat.com', 'البصمة أو الوجه', 'TomTom وFoursquare وGeoapify', '(push token) وحدود الأسعار'],
  };
  for (const w of want.en) assert.ok(en.includes(w), `en lacks: ${w}`);
  for (const w of want.ar) assert.ok(ar.includes(w), `ar lacks: ${w}`);
});

const page = (name) => fs.readFileSync(path.join(import.meta.dirname, '..', name), 'utf8');

test('the delete pages and terms match the Pro account, in both languages, and carry a date', () => {
  const data = page('delete-data.html');
  const account = page('delete-account.html');
  const terms = page('terms.html');
  for (const gone of ['Nafis has no account and no sign-in', 'لا يوجد حساب في نفيس ولا تسجيل دخول', 'Because the app has no account', 'ولأن التطبيق بلا حساب', 'encrypted in transit — for syncing', 'مشفّرة أثناء النقل — لمزامنتها'])
    assert.ok(![data, account].some((h) => h.includes(gone)), `still says: ${gone}`);
  for (const [name, html, words] of [
    ['delete-data', data, ['Nafis Pro account, cloud backup, shared vaults', 'حساب نفيس Pro والنسخ السحابي والخزنات المشتركة']],
    ['delete-account', account, ['Shared family vaults you own', 'الخزنات العائلية المشتركة التي تملكها', 'Server-alert registration', 'تسجيل تنبيهات الخادم']],
    ['terms', terms, ['A shared family vault belongs to the person who created it', 'الخزنة العائلية المشتركة ملك لمن أنشأها']],
  ]) {
    for (const w of words) assert.ok(html.includes(w), `${name} lacks: ${w}`);
    assert.equal((html.match(/<time datetime="\d{4}-\d{2}-\d{2}">/g) || []).length, 2, `${name} needs a dated meta line in each language`);
  }
});
