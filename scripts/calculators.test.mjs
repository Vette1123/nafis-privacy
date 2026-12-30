// The calculators: the sums against Kuwait Zakat House's own page (read 22 Dec 2026), and scripts that parse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buyWidget, COUNTRIES, goldDeal, goldWidget, readNumber, TAX, zakat, zakatWidget } from './calculators.mjs';
import { buildAll } from './build-features.mjs';
import { EXAMPLES, n, workedExample } from './gold-pages.mjs';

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
  // Nobody groups thousands after a zero: this is half a gram, not 500 grams.
  assert.equal(readNumber('0,500'), 0.5);
  assert.equal(readNumber('٠٬٥٠٠'), 0.5);
  assert.equal(readNumber('٠،٧٥٠'), 0.75);
  assert.equal(readNumber('1,00,000'), 100000);
  for (const bad of ['12k', '-5', 'abc', '1.2.3', '1.234,50', '1,2345']) assert.ok(Number.isNaN(readNumber(bad)), bad);
});

const deal = (o) => goldDeal({ w: 10, price: 100, making: 0, by: 'gram', tax: 0, on: 'all', cut: 0, ...o });

test('making charge per gram and as a percent of the metal', () => {
  assert.deepEqual(deal({ making: 5 }), { metal: 1000, making: 50, tax: 0, total: 1050, sell: 1000 });
  near(deal({ making: 5, by: 'pct' }).making, 50);
  near(deal({ price: 200, making: 5, by: 'pct' }).making, 100);
  near(deal({ price: 200, making: 5 }).making, 50);
});

test('tax on the making charge alone against tax on the whole amount', () => {
  near(deal({ making: 20, tax: 14, on: 'making' }).tax, 28);
  near(deal({ making: 20, tax: 14, on: 'making' }).total, 1228);
  near(deal({ making: 20, tax: 15 }).tax, 180);
  near(deal({ making: 20, tax: 15 }).total, 1380);
});

test('selling takes the deduction per gram off the metal, never below zero, with no tax or making', () => {
  near(deal({ making: 20, tax: 15, cut: 3 }).sell, 970);
  assert.equal(deal({ cut: 500 }).sell, 0);
});

test('no weight or no price gives no answer', () => {
  assert.equal(deal({ w: 0 }), null);
  assert.equal(deal({ price: 0 }), null);
});

test('each country starts with its own tax rule', () => {
  assert.deepEqual(TAX, { eg: { tax: 14, on: 'making' }, sa: { tax: 15, on: 'all' }, ae: { tax: 5, on: 'all' } });
  for (const [cc, e] of Object.entries(EXAMPLES)) assert.deepEqual({ tax: e.tax, on: e.on }, TAX[cc], cc);
});

test('each worked example on the page is what the calculator computes', () => {
  const want = { eg: [50000, 210, 51710, 49500], sa: [4000, 660, 5060, 3900], ae: [4000, 215, 4515, 3900] };
  const pages = buildAll();
  for (const [cc, slug] of [['eg', 'egypt'], ['sa', 'saudi-arabia'], ['ae', 'uae']]) {
    const r = goldDeal(EXAMPLES[cc]);
    assert.deepEqual([r.metal, r.tax, r.total, r.sell], want[cc], cc);
    for (const [lang, dir] of [['ar', 'features'], ['en', 'features/en']]) {
      const html = pages.get(`${dir}/gold-calculator-${slug}.html`);
      for (const x of want[cc]) assert.ok(html.includes(n(x, lang)), `${cc} ${lang}: ${x}`);
      assert.ok(html.includes(workedExample(lang, EXAMPLES[cc])), `${cc} ${lang}: example`);
    }
  }
});

test('the gold calculator ships a script that parses, with and without a tax rule', () => {
  for (const html of [buyWidget('ar'), buyWidget('en', 'ae'), buyWidget('en', 'kw')]) {
    new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]);
    assert.doesNotMatch(html, /undefined|\$\{/);
  }
});

/** Runs the script the page ships against a form made from the page's own fields. */
async function openCalculator(html) {
  const fields = {};
  for (const [tag] of html.matchAll(/<input [^>]*>/g)) {
    const at = (name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? '';
    if (at('type') !== 'radio') fields[at('name')] = { value: at('value'), setAttribute() {}, removeAttribute() {} };
    else if (tag.includes(' checked')) fields[at('name')] = { value: at('value') };
  }
  fields.cc = { value: html.match(/<option value="(\w+)" selected>/)[1] };
  const text = {}, dd = [{}, {}, {}, {}], on = {};
  const form = {
    elements: fields,
    querySelector: (q) => (text[q] ??= { textContent: '', toggleAttribute() {} }),
    querySelectorAll: (q) => (q === 'dd' ? dd : Object.values(fields).filter((x) => x.setAttribute)),
    addEventListener: (name, fn) => { on[name] = fn; },
  };
  // Gold at 311.034768 dollars an ounce is 10 dollars a gram.
  const answers = { XAU: { price: 311.034768 }, XAG: { price: 31.1034768 }, USD: { rates: { EGP: 50, SAR: 4, AED: 4, KWD: 0.3 } } };
  const fetch = async (u) => ({ ok: true, json: async () => answers[u.split('/').pop()] });
  new Function('document', 'fetch', 'setTimeout', html.match(/<script>([\s\S]*)<\/script>/)[1])({ currentScript: { previousElementSibling: form } }, fetch, () => 0);
  await new Promise((done) => setTimeout(done, 5));
  const type = (name, value) => { fields[name].value = value; on.input({ target: { name, value } }); };
  return { fields, dd, type, total: () => text['.big'].textContent };
}

test('the shipped gold calculator: a new country drops the old one\'s money, a new karat its own price', async () => {
  const c = await openCalculator(buyWidget('en', 'eg'));
  assert.deepEqual([c.fields.k.value, c.fields.on.value, c.fields.tax.value], ['21', 'making', '14']);
  assert.equal(c.fields.pg.value, '437.50');
  c.type('making', '100');
  c.type('cut', '20');
  assert.equal(c.total(), 'EGP 5,515.00');
  // A price typed for 21K is not the price of 24K, and pounds are not riyals.
  c.type('pg', '999');
  c.type('k', '24');
  assert.equal(c.fields.pg.value, '500.00');
  assert.equal(c.fields.making.value, '100');

  c.type('pg', '999');
  c.type('cc', 'sa');
  assert.deepEqual([c.fields.pg.value, c.fields.tax.value, c.fields.on.value], ['40.00', '15', 'all']);
  assert.deepEqual([c.fields.making.value, c.fields.cut.value], ['', '']);
  assert.equal(c.total(), 'SAR 460.00');

  // A percent has no currency, so it stays. A country with no tax text read gets an empty box.
  c.type('by', 'pct');
  c.type('making', '10');
  c.type('cc', 'kw');
  assert.deepEqual([c.fields.making.value, c.fields.tax.value], ['10', '']);
  assert.equal(c.total(), 'KWD 33.000');
});

test('every page that fills in a tax rate names the official text it came from', () => {
  const pages = buildAll();
  for (const [file, html] of pages) {
    if (!html.includes('name="tax"')) continue;
    const official = { egypt: 'eta.gov.eg', 'saudi-arabia': 'zatca.gov.sa', uae: 'mof.gov.ae' };
    const own = Object.keys(official).filter((cc) => file.endsWith(`gold-calculator-${cc}.html`));
    for (const cc of own.length ? own : Object.keys(official)) assert.ok(html.includes(`${official[cc]}/`), `${file}: ${official[cc]}`);
  }
});
