// The calculators: the sums against Kuwait Zakat House's own page (read 22 Dec 2026), and scripts that parse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, goldWidget, readNumber, zakat, zakatWidget } from './calculators.mjs';

const own = (gold = {}, silver = 0, cash = 0) => ({ gold, silver, cash });
const KW = { gold: 35.95, silver: 0.41 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} is not ${b}`);

test('nisab matches Kuwait Zakat House: 3,055.750 on gold, 243.950 on silver', () => {
  near(zakat(own({ 24: 1 }), KW, COUNTRIES.kw.pure, 'gold').nisab, 3055.75);
  near(zakat(own({ 24: 1 }), KW, COUNTRIES.kw.pure, 'silver').nisab, 243.95);
});

test('Egypt counts nisab on 21 karat, Jordan on 24', () => {
  const p = { gold: 100, silver: 1 };
  assert.ok(zakat(own({ 21: 85 }), p, COUNTRIES.eg.pure, 'gold').due > 0);
  assert.equal(zakat(own({ 21: 85 }), p, COUNTRIES.jo.pure, 'gold').due, 0);
  near(zakat(own({ 21: 100 }), p, COUNTRIES.eg.pure, 'gold').due, 2.5 * 87.5);
});

test('gold, silver and cash add up, and 2.5% falls on the whole', () => {
  const r = zakat(own({ 24: 80 }, 100, 900), { gold: 100, silver: 1 }, 85, 'gold');
  near(r.worth, 9000);
  near(r.due, 225);
});

test('a missing price gives no answer, not a zero', () => {
  assert.equal(zakat(own({ 24: 100 }), { gold: 0, silver: 1 }, 85, 'gold'), null);
  assert.equal(zakat(own({ 24: 100 }), { gold: 0, silver: 1 }, 85, 'silver'), null);
  assert.equal(zakat(own({}, 50), { gold: 100, silver: 0 }, 85, 'gold'), null);
});

test('numbers read in Arabic and English digits, junk reads as nothing', () => {
  assert.equal(readNumber('١٬٢٣٤٫٥'), 1234.5);
  assert.equal(readNumber('1,234.5'), 1234.5);
  assert.equal(readNumber(''), 0);
});

test('both widgets ship scripts that parse', () => {
  for (const html of [zakatWidget('ar'), zakatWidget('en', 'kw'), goldWidget('ar'), goldWidget('en')]) {
    new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]);
    assert.doesNotMatch(html, /undefined|\$\{/);
  }
});

test('a decimal comma is a decimal, and text that is not a number is never counted as 0', () => {
  assert.equal(readNumber('12,5'), 12.5);
  assert.equal(readNumber('١٢٫٥'), 12.5);
  assert.equal(readNumber('1,234'), 1234);
  assert.equal(readNumber('1,00,000'), 100000);
  for (const bad of ['12k', '-5', 'abc', '1.2.3', '1.234,50', '1,2345']) assert.ok(Number.isNaN(readNumber(bad)), bad);
});
