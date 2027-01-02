// node --test scripts/build-go.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// The script once read go.copy.json relative to the shell's folder: from anywhere but the repo
// root it died with ENOENT (17 Nov). Run it from a folder that is not the repo.
test('build-go --check works from any folder, not only the repo root', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./build-go.mjs', import.meta.url)), '--check'], { cwd: os.tmpdir(), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /go pages up to date/);
});

// The card floats over the home picture, which shows 21K at 5,950. It said 24K, 6,702 (2 Jan 2027).
test('the price card says the karat and price its picture shows, and the alert above it names the same karat', () => {
  const copy = JSON.parse(fs.readFileSync(new URL('../go.copy.json', import.meta.url), 'utf8'));
  for (const lang of ['en', 'ar']) {
    const t = copy[lang];
    assert.equal(t.features[0][0], 'home', lang);
    assert.deepEqual([t.demo.meta.match(/\d+/)[0], t.demo.alert.match(/\d+/)[0], t.demo.time], ['21', '21', '5,950'], lang);
  }
});
