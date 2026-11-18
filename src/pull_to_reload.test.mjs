import test from 'node:test';
import assert from 'node:assert/strict';
import { setupPullToReload } from './pull_to_reload.ts';

function setup() {
  const timeline = new EventTarget();
  const state = { available: true, reloads: 0, hint: '' };
  setupPullToReload(timeline, () => state.available, hint => { state.hint = hint; }, () => state.reloads++);
  function touch(type, y, x = 0, count = 1) {
    const event = new Event(type, { cancelable: true });
    const point = { clientX: x, clientY: y, identifier: 1 };
    event.touches = type === 'touchend' ? [] : Array(count).fill(point);
    event.changedTouches = [point];
    timeline.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return { state, touch };
}

test('最上部で十分に引いて離すと一度だけ未読リロードする', () => {
  const { state, touch } = setup();
  touch('touchstart', 100);
  assert.equal(touch('touchmove', 190), true);
  assert.match(state.hint, /離す/);
  assert.equal(state.reloads, 0);
  touch('touchend', 190);
  touch('touchend', 190);
  assert.equal(state.reloads, 1);
  assert.equal(state.hint, '');
});

test('途中から最上部に戻る操作、横スワイプ、短い操作、引き戻し、中断、複数指では更新しない', () => {
  const { state, touch } = setup();
  state.available = false;
  touch('touchstart', 100);
  state.available = true;
  assert.equal(touch('touchmove', 200), false);
  touch('touchend', 200);
  for (const [type, y, x, count] of [
    ['touchmove', 110, 40], ['touchmove', 115], ['touchcancel', 200], ['touchstart', 200, 0, 2],
  ]) {
    touch('touchstart', 100);
    touch(type, y, x, count);
    touch('touchend', y, x);
  }
  touch('touchstart', 100);
  touch('touchmove', 200);
  touch('touchend', 120);
  assert.equal(state.reloads, 0);
  assert.equal(state.hint, '');
});
