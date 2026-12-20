import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_STEP, createAnimationClock } from '../src/animation-clock.js';
import { readPresets } from '../src/presets.js';

test('the default walk keeps noon light and no extra effects', () => {
  assert.deepEqual(readPresets(''), {
    time: 'noon', cinema: false, mute: false, gtao: false, lens: false, maxPixelRatio: 1.5,
  });
});

test('presets read time, cinema and mute from the URL', () => {
  assert.equal(readPresets('?time=golden').time, 'golden');
  assert.equal(readPresets('?time=sunrise').time, 'noon');
  assert.equal(readPresets('?mute=1').mute, true);
  const cinema = readPresets('?cinema=1&time=night');
  assert.equal(cinema.time, 'night');
  assert.equal(cinema.gtao && cinema.lens, true);
  assert.equal(cinema.maxPixelRatio, 2);
});

test('single effect flags keep working without cinema', () => {
  const lens = readPresets('?lens=1');
  assert.equal(lens.lens, true);
  assert.equal(lens.gtao, false);
  assert.equal(readPresets('?gtao=1').gtao, true);
});

test('the clock is idle until a feature animates and caps long steps', () => {
  const clock = createAnimationClock();
  assert.equal(clock.active, false);
  const calls = [];
  const remove = clock.add({ update: (elapsed, delta) => calls.push([elapsed, delta]) });
  assert.equal(clock.active, true);
  clock.advance(0.016);
  clock.advance(5);
  assert.deepEqual(calls, [[0.016, 0.016], [0.016 + MAX_STEP, MAX_STEP]]);
  assert.equal(clock.elapsed.value, 0.016 + MAX_STEP);
  remove();
  assert.equal(clock.active, false);
});
