import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCask } from '../scripts/generate-homebrew-cask.mjs';

function release() {
  return {
    tag_name: 'app-v2.0.3',
    draft: false,
    prerelease: false,
    assets: ['x64', 'aarch64'].map((arch, i) => ({
      name: `midoku-bosatsu_2.0.3_${arch}.dmg`,
      digest: 'sha256:' + (i ? 'a' : 'b').repeat(64),
    })),
  };
}

test('Homebrew Cask selects the matching DMG and checksum for each architecture', () => {
  const cask = generateCask(release());
  assert.match(cask, /version "2\.0\.3"/);
  assert.match(cask, /arch arm: "aarch64", intel: "x64"/);
  assert.match(cask, /sha256 arm: +"a{64}",\s+intel: "b{64}"/);
  assert.ok(cask.includes('/releases/download/app-v#{version}/midoku-bosatsu_#{version}_#{arch}.dmg'));
  assert.ok(cask.includes('app "midoku-bosatsu.app"'));
});

test('Homebrew Cask rejects unpublished releases and invalid or missing DMGs', () => {
  for (const override of [{ draft: true }, { prerelease: true }, { tag_name: 'app-v2.0.4' },
    { assets: release().assets.slice(1) }, { tag_name: 'app-v2.0.3" ' }]) {
    assert.throws(() => generateCask({ ...release(), ...override }));
  }
  const invalid = release();
  invalid.assets[1].digest = null;
  assert.throws(() => generateCask(invalid));
});
