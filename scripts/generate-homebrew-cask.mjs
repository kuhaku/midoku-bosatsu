import { readFileSync } from 'node:fs';
import { stableRelease } from './homebrew-release.mjs';

export function generateCask(release) {
  const { version, checksum } = stableRelease(release);

  return `cask "midoku-bosatsu" do
  arch arm: "aarch64", intel: "x64"

  version "${version}"
  sha256 arm:   "${checksum(`midoku-bosatsu_${version}_aarch64.dmg`)}",
         intel: "${checksum(`midoku-bosatsu_${version}_x64.dmg`)}"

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
