import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import { configureAndroidEnvironment } from './android-env.mjs';

// Homebrew Rust cannot use iOS targets installed by rustup.
// Also covers Xcode's `npm run tauri ios xcode-script` phase.
if (process.argv[2] === 'ios' && process.platform === 'darwin') {
  process.env.PATH = `${join(homedir(), '.cargo', 'bin')}${delimiter}${process.env.PATH ?? ''}`;
}

if (process.argv[2] === 'android') {
  configureAndroidEnvironment(process.env, process.platform, homedir());
}

await import('@tauri-apps/cli/tauri.js');
