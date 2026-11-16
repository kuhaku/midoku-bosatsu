import test from 'node:test';
import assert from 'node:assert/strict';

const visibility = await import('./shortcut_key_list_visibility.ts').catch(() => null);

test('キーボードショートカットが無効ならキー一覧を左ナビに表示しない', () => {
  assert.ok(visibility, 'キー一覧の表示判定モジュールが必要です');
  assert.equal(visibility.isShortcutKeyListNavigationVisible(false), false);
});

test('キーボードショートカット設定が未指定または有効ならキー一覧を左ナビに表示する', () => {
  assert.ok(visibility, 'キー一覧の表示判定モジュールが必要です');
  assert.equal(visibility.isShortcutKeyListNavigationVisible(undefined), true);
  assert.equal(visibility.isShortcutKeyListNavigationVisible(true), true);
});

for (const [name, device] of [
  ['Android', { userAgent: 'Mozilla/5.0 (Linux; Android 15)', platform: 'Linux armv8l', maxTouchPoints: 5 }],
  ['iPhone', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }],
  ['iPadOS', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 5 }],
]) {
  test(`${name}では設定に関係なくショートカットのナビを表示しない`, () => {
    for (const enabled of [true, false, undefined]) {
      assert.equal(visibility.isShortcutKeyListNavigationVisible(enabled, device), false);
    }
  });
}

test('デスクトップでは従来どおり設定に従う', () => {
  const device = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 0 };
  for (const enabled of [true, false, undefined]) {
    assert.equal(visibility.isShortcutKeyListNavigationVisible(enabled, device), enabled ?? true);
  }
});
