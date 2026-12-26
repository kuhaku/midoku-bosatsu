import assert from 'node:assert/strict';
import test from 'node:test';
import { generateFormula } from '../scripts/generate-homebrew-formula.mjs';

const asset = { name: 'midoku-bosatsu_2.0.3_amd64.AppImage', digest: 'sha256:' + 'c'.repeat(64) };
const release = {
  tag_name: 'app-v2.0.3',
  draft: false,
  prerelease: false,
  assets: [{ ...asset, name: asset.name + '.sig', digest: null }, asset],
};

test('Linux Formula uses the amd64 AppImage and its checksum without requiring macOS assets', () => {
  const formula = generateFormula(release);
  assert.match(formula, /class MidokuBosatsu < Formula/);
  assert.ok(formula.includes('/releases/download/app-v2.0.3/midoku-bosatsu_2.0.3_amd64.AppImage'));
  assert.match(formula, /sha256 "c{64}"/);
  assert.match(formula, /depends_on :linux/);
  assert.match(formula, /depends_on arch: :x86_64/);
  assert.ok(formula.includes('(bin/"midoku-bosatsu").write_env_script'));
  assert.ok(formula.includes('"APPIMAGE_EXTRACT_AND_RUN" => "1"'));
});

test('Linux Formula rejects unstable releases, wrong assets and invalid checksums', () => {
  for (const override of [
    { draft: true }, { prerelease: true }, { tag_name: 'app-v2.0.4' },
    { assets: [] }, { assets: [{ ...asset, digest: null }] },
    { assets: [{ ...asset, digest: 'sha256:123' }] },
    { assets: [{ ...asset, name: 'midoku-bosatsu_2.0.3_arm64.AppImage' }] },
  ]) {
    assert.throws(() => generateFormula({ ...release, ...override }));
  }
});
