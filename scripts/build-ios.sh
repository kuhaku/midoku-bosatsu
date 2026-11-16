#!/bin/sh
# Build Midoku Bosatsu for iOS (Tauri 2) on macOS.
# Usage:
#   ./scripts/build-ios.sh            # prerequisites + ios init (once) + simulator build check
#   ./scripts/build-ios.sh build      # same, then `tauri ios build` (needs signing for device/App Store)
set -eu
cd "$(dirname "$0")/.."

# Use the rustup-managed toolchain. A Homebrew cargo/rustc earlier in PATH
# has its own sysroot and cannot see the iOS targets rustup installed,
# which fails with "can't find crate for `core`" for aarch64-apple-ios-sim.
if [ -d "$HOME/.cargo/bin" ]; then
  PATH="$HOME/.cargo/bin:$PATH"
  export PATH
fi
echo "cargo: $(command -v cargo)"
echo "rustc: $(command -v rustc)"

if [ "$(uname)" != "Darwin" ]; then
  echo "iOS builds require macOS with the full Xcode app installed." >&2
  exit 1
fi
if ! xcodebuild -version >/dev/null 2>&1; then
  echo "Xcode was not found. Install Xcode, launch it once, then re-run." >&2
  exit 1
fi

# Rust iOS targets (official Tauri prerequisites)
rustup target add aarch64-apple-ios x86_64-apple-ios aarch64-apple-ios-sim

# CocoaPods (official Tauri prerequisite for iOS)
if ! command -v pod >/dev/null 2>&1; then
  echo "CocoaPods not found; installing with Homebrew..."
  brew install cocoapods
fi

npm install

# Generate the Xcode project under src-tauri/gen/apple (once)
if [ ! -d src-tauri/gen/apple ]; then
  npm run tauri:ios:init
fi

# Frontend + Rust must compile for the iOS simulator target first.
# This is the signing-free check that the iOS build works.
cargo check --manifest-path src-tauri/Cargo.toml --target aarch64-apple-ios-sim
npm run build

echo "iOS simulator check passed: Rust (aarch64-apple-ios-sim) + frontend build OK."
echo "Run on a simulator with:  npm run tauri:ios:dev"

if [ "${1:-}" = "sim" ]; then
  echo "Building a debug .app for the iOS simulator (unsigned)..."
  npm run tauri -- ios build --debug --target aarch64-sim --no-sign
  echo "Simulator .app is under src-tauri/gen/apple/build/"
  exit 0
fi

if [ "${1:-}" = "build" ]; then
  echo "Building an iOS release build (device/App Store signing required)..."
  echo "If signing fails, set your team in Xcode (src-tauri/gen/apple) or export APPLE_DEVELOPMENT_TEAM=<your team id>."
  npm run tauri:ios:build
fi
