import { isMobileUserAgent } from './app_updates.ts';

export function isShortcutKeyListNavigationVisible(
  keyboardShortcutsEnabled: boolean | undefined,
  device: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> | undefined =
    typeof navigator === 'undefined' ? undefined : navigator,
): boolean {
  if (device && isMobileUserAgent(device.userAgent ?? '', device.platform ?? '', device.maxTouchPoints ?? 0)) {
    return false;
  }
  return keyboardShortcutsEnabled ?? true;
}
