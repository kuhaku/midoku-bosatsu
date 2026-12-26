cask "midoku-bosatsu" do
  arch arm: "aarch64", intel: "x64"

  version "2.0.3"
  sha256 arm:   "1d1bd1b48ec8bfaa959a1e7ac35c5392b08c43275d4f5484c3477b6d3a591433",
         intel: "ef65b207a28b5aece9ef18bd034cf3ac46691d214581ff5223fac7f242ee2529"

  url "https://github.com/kuhaku/midoku-bosatsu/releases/download/app-v#{version}/midoku-bosatsu_#{version}_#{arch}.dmg"
  name "未読菩薩"
  name "Midoku Bosatsu"
  desc "Reader for Ayashii World bulletin boards"
  homepage "https://github.com/kuhaku/midoku-bosatsu"

  auto_updates true

  app "midoku-bosatsu.app"
end
