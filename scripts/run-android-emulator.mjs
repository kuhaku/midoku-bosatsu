import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { configureAndroidEnvironment } from './android-env.mjs';

// Run from the user's terminal: installs the image, creates a dedicated AVD,
// then lets Tauri boot it, install the app, and show build/runtime errors.
process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
configureAndroidEnvironment(process.env, process.platform, homedir());

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed (${result.status ?? result.signal})`);
  return result;
}

try {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') {
    throw new Error('このスクリプトはApple SiliconのmacOS用です。');
  }
  const sdk = process.env.ANDROID_HOME;
  const toolsRoot = join(sdk, 'cmdline-tools');
  const versions = existsSync(toolsRoot)
    ? readdirSync(toolsRoot).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
    : [];
  const version = ['latest', ...versions].find(name => existsSync(join(toolsRoot, name, 'bin', 'sdkmanager')));
  if (!version) {
    throw new Error('Android Studio → SDK Manager → SDK Toolsで「Android SDK Command-line Tools (latest)」を導入し、再実行してください。');
  }
  const bin = join(toolsRoot, version, 'bin');
  const emulator = join(sdk, 'emulator', 'emulator');
  const avd = 'midoku_bosatsu_arm64';
  const image = 'system-images;android-36;google_apis;arm64-v8a';

  if (process.argv.includes('--check')) {
    console.log(`SDK: ${sdk}\nCommand-line Tools: ${bin}\nAVD: ${avd}\nImage: ${image}`);
    run(emulator, ['-list-avds']);
    process.exit(0);
  }

  // License prompts remain interactive; do not accept terms automatically.
  run(join(bin, 'sdkmanager'), [`--sdk_root=${sdk}`, '--install', 'platform-tools', 'emulator', image]);
  const available = run(emulator, ['-list-avds'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).stdout;
  if (!available.split(/\r?\n/).includes(avd)) {
    run(join(bin, 'avdmanager'), ['create', 'avd', '--name', avd, '--package', image], {
      input: 'no\n', stdio: ['pipe', 'inherit', 'inherit'],
    });
  }
  run('rustup', ['target', 'add', 'aarch64-linux-android']);
  run(join(sdk, 'platform-tools', 'adb'), ['start-server']);
  run(process.execPath, ['scripts/tauri.mjs', 'android', 'dev', avd]);
} catch (error) {
  console.error(`\nAndroidエミュレータを起動できませんでした: ${error.message}`);
  process.exitCode = 1;
}
