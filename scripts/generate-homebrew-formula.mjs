import { readFileSync } from 'node:fs';
import { stableRelease } from './homebrew-release.mjs';

export function generateFormula(release) {
  const { version, checksum } = stableRelease(release);
  const filename = `midoku-bosatsu_${version}_amd64.AppImage`;

  return `class MidokuBosatsu < Formula
  desc "Reader for Ayashii World bulletin boards"
  homepage "https://github.com/kuhaku/midoku-bosatsu"
  url "https://github.com/kuhaku/midoku-bosatsu/releases/download/app-v${version}/${filename}", using: :nounzip
  version "${version}"
  sha256 "${checksum(filename)}"
  license "WTFPL"

  depends_on arch: :x86_64
  depends_on :linux

  def install
    libexec.install "${filename}" => "midoku-bosatsu.AppImage"
    image = libexec/"midoku-bosatsu.AppImage"
    image.chmod 0755
    (bin/"midoku-bosatsu").write_env_script image, "APPIMAGE_EXTRACT_AND_RUN" => "1"
  end

  test do
    system libexec/"midoku-bosatsu.AppImage", "--appimage-extract", "usr/bin/midoku-bosatsu"
    assert_path_exists testpath/"squashfs-root/usr/bin/midoku-bosatsu"
    assert_predicate bin/"midoku-bosatsu", :executable?
  end
end
`;
}

if (import.meta.main) {
  process.stdout.write(generateFormula(JSON.parse(readFileSync(0, 'utf8'))));
}
