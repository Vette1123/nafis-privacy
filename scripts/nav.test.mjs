// node --test scripts/nav.test.mjs
// The header nav must send each language to a page IN that language, on every page that wears it:
// English reads go, features/en, privacy, terms; Arabic reads go-ar, features, privacy, terms.
// A reader who never touched the toggle must never be handed the other language by a nav link.
import { pageLang } from './one-language.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = 'https://www.mohamedgado.com/projects/nafis';
const EN = [`${B}/go`, `${B}/features/en`, `${B}/privacy`, `${B}/terms.html`];
const AR = [`${B}/go-ar`, `${B}/features`, `${B}/privacy#ar`, `${B}/terms.html`];
const hrefs = (nav) => [...nav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
const navs = (html) => Object.fromEntries([...html.matchAll(/<nav class="topnav" lang="(\w+)"[\s\S]*?<\/nav>/g)].map((m) => [m[1], m[0]]));
const brands = (html) => Object.fromEntries([...html.matchAll(/<a class="brand" lang="(\w+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
const read = (f) => fs.readFileSync(path.join(repo, f), 'utf8');

function pages() {
  const out = ['index.html', 'terms.html', 'delete-account.html', 'delete-data.html', 'go.html', 'go-ar.html'];
  for (const d of ['features', 'features/en'])
    for (const f of fs.readdirSync(path.join(repo, d)).filter((f) => f.endsWith('.html'))) out.push(`${d}/${f}`);
  return out;
}

test('the header partial: English nav and brand go to English pages, Arabic nav and brand to Arabic ones', () => {
  const h = read('partials/header.html');
  assert.deepEqual(hrefs(navs(h).en), EN);
  assert.deepEqual(hrefs(navs(h).ar), AR);
  assert.deepEqual(brands(h), { en: `${B}/go`, ar: `${B}/go-ar` });
});

test('every built page carries the same nav targets', () => {
  const bad = [];
  for (const f of pages()) {
    const html = read(f);
    const n = navs(html);
    const b = brands(html);
    // A page with a URL per language keeps only its own half (one-language.mjs).
    const own = pageLang(html);
    const [en, ar] = [own !== 'ar', own !== 'en'];
    if ((en && (JSON.stringify(hrefs(n.en ?? '')) !== JSON.stringify(EN) || b.en !== `${B}/go`)) || (ar && (JSON.stringify(hrefs(n.ar ?? '')) !== JSON.stringify(AR) || b.ar !== `${B}/go-ar`))) bad.push(f);
  }
  assert.ok(pages().length >= 26, 'page list found');
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} pages with a wrong nav`);
});

test('the active-page marker sits on the right link', () => {
  const cur = (f, lang) => [...navs(read(f))[lang].matchAll(/<a href="([^"]+)" aria-current="page"/g)].map((m) => m[1]);
  assert.deepEqual(cur('go.html', 'en'), [`${B}/go`]);
  assert.deepEqual(cur('go-ar.html', 'ar'), [`${B}/go-ar`]);
  assert.deepEqual(cur('index.html', 'en'), [`${B}/privacy`]);
  assert.deepEqual(cur('terms.html', 'ar'), [`${B}/terms.html`]);
});
