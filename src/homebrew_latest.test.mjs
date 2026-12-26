import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { generateCask } from '../scripts/generate-homebrew-cask.mjs';
import { generateFormula } from '../scripts/generate-homebrew-formula.mjs';
import { changedPackages } from '../scripts/homebrew-latest.mjs';

function release(version) {
  return {
    tag_name: `app-v${version}`, draft: false, prerelease: false,
    assets: ['aarch64.dmg', 'x64.dmg', 'amd64.AppImage'].map(suffix => ({
      name: `midoku-bosatsu_${version}_${suffix}`, digest: 'sha256:' + 'a'.repeat(64),
    })),
  };
}

const current = release('2.0.3');
const installed = {
  'Casks/midoku-bosatsu.rb': generateCask(current),
  'Formula/midoku-bosatsu.rb': generateFormula(current),
};
const changes = (latest, files = installed) =>
  changedPackages(latest, path => files[path]).map(job => job.type);

test('Homebrew ignores unrelated release edits and follows Latest in either direction', () => {
  assert.deepEqual(changes({ ...current, body: 'edited notes' }), []);
  for (const version of ['2.0.2', '2.0.4']) {
    assert.deepEqual(changes(release(version)), ['cask', 'formula']);
  }
});

test('Homebrew only runs the job for a missing package or replaced asset', () => {
  assert.deepEqual(changes(current, { ...installed, 'Formula/midoku-bosatsu.rb': undefined }), ['formula']);
  const updated = release('2.0.3');
  updated.assets[0].digest = 'sha256:' + 'b'.repeat(64);
  assert.deepEqual(changes(updated), ['cask']);
});

test('Homebrew checks Latest on release events and on a schedule, not pushes', () => {
  const workflow = readFileSync(new URL('../.github/workflows/homebrew.yml', import.meta.url), 'utf8');
  assert.match(workflow, /types: \[.*released.*edited.*deleted.*\]/);
  assert.match(workflow, /schedule:\s+- cron:/);
  assert.doesNotMatch(workflow, /^  push:/m);
  assert.match(workflow, /needs\.check\.outputs\.matrix/);
});
