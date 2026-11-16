import { existsSync, readdirSync } from 'node:fs';
import { delimiter, join } from 'node:path';

export function configureAndroidEnvironment(env, platform, home) {
  env.PATH = `${join(home, '.cargo', 'bin')}${delimiter}${env.PATH ?? ''}`;
  const defaultSdk = platform === 'darwin'
    ? join(home, 'Library', 'Android', 'sdk')
    : platform === 'win32'
      ? join(env.LOCALAPPDATA || join(home, 'AppData', 'Local'), 'Android', 'Sdk')
      : join(home, 'Android', 'Sdk');
  env.ANDROID_HOME ||= env.ANDROID_SDK_ROOT || defaultSdk;
  if (!env.JAVA_HOME && platform === 'darwin') {
    env.JAVA_HOME = '/Applications/Android Studio.app/Contents/jbr/Contents/Home';
  }
  const ndkRoot = join(env.ANDROID_HOME, 'ndk');
  if (!env.NDK_HOME && existsSync(ndkRoot)) {
    const versions = readdirSync(ndkRoot, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && /^\d+(\.\d+)+$/.test(entry.name))
      .map(entry => entry.name)
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (versions.length) env.NDK_HOME = join(ndkRoot, versions.at(-1));
  }
  return env;
}
