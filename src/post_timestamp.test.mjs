import assert from 'node:assert/strict';
import test from 'node:test';
import { formatPostTimestamp } from './post_timestamp.ts';

test('モバイルでは年と曜日を省略し、月日と時刻を半角スペースで区切る', () => {
  const expected = '11/20 09:59:29';
  for (const time of ['09時59分29秒', ' 09時59分29秒', '　09:59:29', '09:59:29']) {
    const raw = '2026/11/20(金)' + time;
    assert.equal(formatPostTimestamp(raw, true), expected);
    assert.equal(formatPostTimestamp(raw, false), raw);
  }
  assert.equal(formatPostTimestamp('日時不明', true), '日時不明');
  assert.equal(formatPostTimestamp('', true), '-');
});
