class MidokuBosatsu < Formula
  desc "Reader for Ayashii World bulletin boards"
  homepage "https://github.com/kuhaku/midoku-bosatsu"
  url "https://github.com/kuhaku/midoku-bosatsu/releases/download/app-v2.0.3/midoku-bosatsu_2.0.3_amd64.AppImage", using: :nounzip
  version "2.0.3"
  sha256 "d24fa218f59087fb992fecd1ba5c4584471ce6b4414a3889f53d1e01c6dde094"
  license "WTFPL"

  depends_on arch: :x86_64
  depends_on :linux

  def install
    libexec.install "midoku-bosatsu_2.0.3_amd64.AppImage" => "midoku-bosatsu.AppImage"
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
