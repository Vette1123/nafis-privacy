// node --test scripts/features.test.mjs
// The feature pages are generated from data, so the data is where a mistake hides: a slug that
// is not a file, a related card that points nowhere, a title that Google would cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURES, UI } from './features-data.mjs';
import { COUNTRY_PAGES } from './country-pages.mjs';
import { buildAll } from './build-features.mjs';
import { GO } from './components.mjs';

const slugs = new Set(FEATURES.map((f) => f.slug));

test('every feature is complete in both languages', () => {
  assert.equal(slugs.size, FEATURES.length, 'duplicate slug');
  for (const f of FEATURES) {
    for (const lang of ['ar', 'en']) {
      const c = f[lang];
      assert.ok(c.points.length >= 4, `${f.slug} ${lang}: points`);
      assert.ok(c.faq.length >= 3, `${f.slug} ${lang}: faq`);
      assert.ok([...c.title].length <= 60, `${f.slug} ${lang}: title ${[...c.title].length}`);
      assert.ok(c.description.length >= 110 && c.description.length <= 160, `${f.slug} ${lang}: description ${c.description.length}`);
    }
    for (const r of f.related) assert.ok(slugs.has(r) && r !== f.slug, `${f.slug}: related ${r}`);
    if (f.shot) assert.ok(UI.en.shotAlt[f.shot] && UI.ar.shotAlt[f.shot], `${f.slug}: shot alt`);
  }
});

test('one page per feature per language, plus both hubs', () => {
  const files = [...buildAll().keys()];
  assert.equal(files.length, FEATURES.length * 2 + 2);
  assert.ok(files.includes('features/index.html') && files.includes('features/en/index.html'));
});

// On Rafiq's pages, the same template, five people tapped the phone picture again and again and nothing happened.
test('the phone picture is a link to the install page, in the page\'s language', () => {
  let seen = 0;
  for (const [file, html] of buildAll()) {
    for (const [, figure] of html.matchAll(/<figure class="shot"([\s\S]*?)<\/figure>/g)) {
      const lang = file.startsWith('features/en/') ? 'en' : 'ar';
      const link = figure.match(/^ data-place="shot"><a href="([^"]+)" aria-label="([^"]+)"><picture>/);
      assert.ok(link, `${file}: the picture is not a link`);
      assert.equal(link[1], GO[lang], file);
      assert.ok(link[2].startsWith(`${UI[lang].downloadAria}: `), `${file}: ${link[2]}`);
      seen += 1;
    }
  }
  assert.ok(seen >= 14, `only ${seen} pictures checked`);
});

test('optional steps render as an ordered How it works list, in both languages or neither', () => {
  const pages = buildAll();
  const withSteps = FEATURES.filter((f) => f.en.steps || f.ar.steps);
  assert.ok(withSteps.length >= 1, 'no feature has steps');
  for (const f of withSteps) {
    assert.ok(f.en.steps?.length >= 3 && f.ar.steps?.length === f.en.steps.length, `${f.slug}: steps per language`);
    assert.equal(Boolean(f.en.stepsH), Boolean(f.ar.stepsH), `${f.slug}: stepsH in one language only`);
    for (const [lang, file] of [['en', `features/en/${f.slug}.html`], ['ar', `features/${f.slug}.html`]]) {
      const html = pages.get(file);
      const h = f[lang].stepsH ?? UI[lang].howH;
      assert.ok(html.includes(`<h2>${h}</h2>`), `${file}: heading`);
      assert.match(html, /<ol class="points steps">/);
      for (const s of f[lang].steps) assert.ok(html.includes(s), `${file}: step ${s.slice(0, 30)}`);
    }
  }
  assert.ok(withSteps.some((f) => f.en.stepsH), 'no feature uses its own steps heading');
  const plain = FEATURES.find((f) => !f.en.steps);
  if (plain) assert.doesNotMatch(pages.get(`features/en/${plain.slug}.html`), /class="points steps"/);
});

test('a page with an FAQ says so in JSON-LD, with the same questions it shows', () => {
  const html = buildAll().get('features/en/price-alerts.html');
  assert.match(html, /"@type":"FAQPage"/);
  for (const [q] of FEATURES.find((f) => f.slug === 'price-alerts').en.faq) assert.ok(html.includes(`<summary>${q}</summary>`));
  assert.match(html, /"applicationCategory":"FinanceApplication"/);
});

// 4 Dec 2026 audit: the zakat and Compass pages promised "methodology pages" behind every number,
// and the web has none (the app has one screen, for prices). The zakat page never said what
// nisab is. A page states what the app does: lib/vault/value.ts zakatInfo, 85 g at the sell price.
test('no page promises a methodology page; the zakat page says what nisab is and that it is no fatwa', () => {
  const text = (lang) => JSON.stringify(FEATURES.map((f) => f[lang]));
  assert.doesNotMatch(text('en'), /methodology page/i);
  assert.doesNotMatch(text('ar'), /صفحات? المنهجية|صفحة منهجية/);
  const zakat = FEATURES.find((f) => f.slug === 'zakat-calculator');
  assert.match(JSON.stringify(zakat.en), /85 g of pure gold/);
  assert.match(JSON.stringify(zakat.ar), /٨٥ جرامًا من الذهب الخالص/);
  assert.match(JSON.stringify(zakat.en.faq), /fatwa/);
  assert.match(JSON.stringify(zakat.ar.faq), /فتوى/);
});

// 4 Dec 2026 audit: the gold price page said where its number comes from in one line and never
// how fresh it is. The app's "How prices are calculated" screen (lib/i18n/strings.ts method*)
// says both; the page now walks the same steps.
test('the gold price page says where the price comes from, how fresh it is, and that it is indicative', () => {
  const gold = FEATURES.find((f) => f.slug === 'gold-price-today');
  for (const lang of ['en', 'ar']) assert.equal(gold[lang].steps?.length, 5, lang);
  assert.match(gold.en.steps.join(' '), /two independent sagha boards/);
  assert.match(gold.en.steps.join(' '), /Friday's close/);
  assert.match(gold.en.steps.join(' '), /indicative/);
  assert.match(gold.ar.steps.join(' '), /لوحتين مستقلتين/);
  assert.match(gold.ar.steps.join(' '), /إقفال الجمعة/);
  assert.match(gold.ar.steps.join(' '), /استرشادية/);
});

test('hub and related cards title each feature with a heading', () => {
  const hub = buildAll().get('features/index.html');
  const titles = [...hub.matchAll(/<ul class="cards">[\s\S]*?<\/ul>/g)].join('');
  assert.equal((titles.match(/<h3>/g) ?? []).length, FEATURES.length);
  assert.doesNotMatch(titles, /<b>/);
});

// 6 Dec 2026: Google crawled the English feature pages and declined to index them ("Crawled -
// currently not indexed"); gold-news had 237 words of <main>. Every feature page needs real depth.
test('every built feature page has enough words in <main>', () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const words = (file) => {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
    const text = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
    return text.split(/\s+/).filter(Boolean).length;
  };
  const fails = [];
  for (const [dir, min] of [['features/en', 700], ['features', 550]]) {
    for (const f of FEATURES) {
      const file = `${dir}/${f.slug}.html`;
      const n = words(file);
      if (n < min) fails.push(`${file}: ${n} words in <main>, need ${min}`);
    }
  }
  assert.deepEqual(fails, []);
});

// 4 Dec 2026: the Arabic portfolio copy said the value was «شاملةً المصنعية» (including the making
// charge), the opposite of the app and of the page's own steps: a shop never pays it back.
test('the Arabic portfolio copy never says the value includes the making charge', () => {
  const p = FEATURES.find((f) => f.slug === 'gold-portfolio').ar;
  assert.doesNotMatch(JSON.stringify(p), /شاملةً المصنعية|تحتسب المصنعية،/);
  assert.match(p.description, /بعد خصم المصنعية/);
});

// 27 Dec: the page named seven countries and offered an eighth.
test('the gold price page names every market the app offers', () => {
  const gold = FEATURES.find((f) => f.slug === 'gold-price-today');
  const markets = {
    en: ['Egypt', 'United States', 'Saudi Arabia', 'UAE', 'Kuwait', 'Qatar', 'Bahrain', 'Oman', 'Jordan', 'United Kingdom', 'eurozone', 'Türkiye', 'Lebanon', 'Palestine', 'Morocco', 'Tunisia'],
    ar: ['مصر', 'الولايات المتحدة', 'السعودية', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان', 'الأردن', 'بريطانيا', 'منطقة اليورو', 'تركيا', 'لبنان', 'فلسطين', 'المغرب', 'تونس'],
  };
  for (const lang of ['ar', 'en']) {
    const answer = gold[lang].faq.map((f) => f.join(' ')).join(' ');
    for (const m of markets[lang]) assert.ok(answer.includes(m), `${lang}: ${m}`);
  }
});

// 27 Dec: Egypt's page works with 85 g of 21K and Saudi cash with silver, then sent the reader to an
// app that always measures nisab on 85 g of pure gold (nafis-app/lib/vault/value.ts).
test('a country zakat page says which nisab the app itself uses', () => {
  for (const f of COUNTRY_PAGES) {
    assert.ok(JSON.stringify(f.en.sections).includes('The app always measures nisab as 85 grams of pure gold'), f.slug);
    assert.ok(JSON.stringify(f.ar.sections).includes('ويحسب التطبيق النصاب دائمًا على ٨٥ جرامًا من الذهب الخالص'), f.slug);
  }
});
