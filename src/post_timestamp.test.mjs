import assert from 'node:assert/strict';
import test from 'node:test';
import { formatPostTimestamp } from './post_timestamp.ts';

test('モバイルでは曜日と時刻の間隔を詰め、時分秒をコロンで区切る', () => {
  const expected = '2026/11/20(金)09:59:29';
  for (const time of ['09時59分29秒', ' 09時59分29秒', '　09:59:29', '09:59:29']) {
    const raw = '2026/11/20(金)' + time;
    assert.equal(formatPostTimestamp(raw, true), expected);
    assert.equal(formatPostTimestamp(raw, false), raw);
  }
  assert.equal(formatPostTimestamp('日時不明', true), '日時不明');
  assert.equal(formatPostTimestamp('', true), '-');
});
