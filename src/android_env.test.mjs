import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { configureAndroidEnvironment } from '../scripts/android-env.mjs';

test('Android CLIはmacOSのSDKと最新のNDK、rustupのパスを使う', () => {
  const home = mkdtempSync(join(tmpdir(), 'midoku-android-env-'));
  try {
    const sdk = join(home, 'Library/Android/sdk');
    mkdirSync(join(sdk, 'ndk/9.0.0'), { recursive: true });
    mkdirSync(join(sdk, 'ndk/30.0.0'), { recursive: true });
    const env = { PATH: '/usr/bin' };
    configureAndroidEnvironment(env, 'darwin', home);
    assert.equal(env.ANDROID_HOME, sdk);
    assert.equal(env.NDK_HOME, join(sdk, 'ndk/30.0.0'));
    assert.equal(env.JAVA_HOME, '/Applications/Android Studio.app/Contents/jbr/Contents/Home');
    assert.equal(env.PATH.split(delimiter)[0], join(home, '.cargo/bin'));
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('Android CLIは明示されたSDK・NDK・Javaを維持する', () => {
  const env = { ANDROID_HOME: '/custom/sdk', NDK_HOME: '/custom/ndk', JAVA_HOME: '/custom/java' };
  configureAndroidEnvironment(env, 'darwin', '/home/test');
  assert.equal(env.ANDROID_HOME, '/custom/sdk');
  assert.equal(env.NDK_HOME, '/custom/ndk');
  assert.equal(env.JAVA_HOME, '/custom/java');
});

test('SDK未導入時もヘルプ表示用の環境設定では例外を投げない', () => {
  const env = { ANDROID_SDK_ROOT: '/missing/sdk' };
  configureAndroidEnvironment(env, 'linux', '/missing/home');
  assert.equal(env.ANDROID_HOME, '/missing/sdk');
  assert.equal(env.NDK_HOME, undefined);
});
