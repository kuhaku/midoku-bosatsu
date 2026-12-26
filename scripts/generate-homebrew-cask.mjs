import { readFileSync } from 'node:fs';

export function generateCask(release) {
  const version = /^app-v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
  if (!version || release.draft !== false || release.prerelease !== false) {
    throw new Error('Expected a published stable app-vX.Y.Z release');
  }

  function checksum(arch) {
    const name = `midoku-bosatsu_${version}_${arch}.dmg`;
    const asset = release.assets.find((item) => item.name === name);
    const digest = /^sha256:([a-f0-9]{64})$/.exec(asset?.digest)?.[1];
    if (!digest) throw new Error(`Missing DMG or SHA-256 digest for ${name}`);
    return digest;
  }

  return `cask "midoku-bosatsu" do
  arch arm: "aarch64", intel: "x64"

  version "${version}"
  sha256 arm:   "${checksum('aarch64')}",
         intel: "${checksum('x64')}"

  url "https://github.com/kuhaku/midoku-bosatsu/releases/download/app-v#{version}/midoku-bosatsu_#{version}_#{arch}.dmg"
  name "未読菩薩"
  name "Midoku Bosatsu"
  desc "Reader for Ayashii World bulletin boards"
  homepage "https://github.com/kuhaku/midoku-bosatsu"

  auto_updates true

  app "midoku-bosatsu.app"
end
`;
}

if (import.meta.main) {
  process.stdout.write(generateCask(JSON.parse(readFileSync(0, 'utf8'))));
}
