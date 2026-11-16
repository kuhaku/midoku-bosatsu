#!/bin/sh
# Build an arm64 debug APK. Android Studio/SDK and rustup are prerequisites.
set -eu
cd "$(dirname "$0")/.."

if [ ! -d node_modules ]; then
  npm ci
fi
if [ ! -f src-tauri/gen/android/gradlew ]; then
  npm run tauri:android:init -- --ci --skip-targets-install
fi
npm run tauri:android:build
