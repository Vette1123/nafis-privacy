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
