import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_STEP, createAnimationClock } from '../../src/render/animation-clock.js';
import {
    DEFAULT_SETTINGS,
    nextSeason,
    nextTime,
    readPresets,
    readSettings,
    settingsSearch,
} from '../../src/ui/presets.js';
import { LOOK_ICONS, SETTING_CONTROLS } from '../../src/ui/settings-panel.js';
import { STRINGS } from '../../src/ui/strings.js';

test('the default walk opens at golden hour with its usual bloom', () => {
    assert.deepEqual(readPresets(''), {
        season: 'winter',
        time: 'golden',
        cinema: false,
        mute: false,
        perf: false,
        map: true,
        sky: false,
        gtao: false,
        lens: true,
        maxPixelRatio: 1.5,
    });
});

test('the performance overlay is off unless ?perf=1 asks for it', () => {
    assert.equal(readPresets('?perf=1').perf, true);
    assert.equal(readPresets('?cinema=1').perf, false);
});

test('the minimap shows unless ?map=0 hides it', () => {
    assert.equal(readPresets('?map=0').map, false);
    assert.equal(settingsSearch({ ...DEFAULT_SETTINGS, map: false }), '?map=0');
});

test('the sky shading is off unless ?sky=1 asks for it', () => {
    assert.equal(readPresets('?sky=1').sky, true);
    assert.equal(settingsSearch({ ...DEFAULT_SETTINGS, sky: true }), '?sky=1');
});

test('presets read time, cinema and mute from the URL', () => {
    assert.equal(readPresets('?time=golden').time, 'golden');
    assert.deepEqual(readPresets('?time=sunrise'), readPresets(''));
    assert.deepEqual(readPresets('?time=golden'), readPresets(''));
    assert.equal(readPresets('?time=noon').lens, false);
    assert.equal(settingsSearch(readSettings('?time=noon')), '?time=noon');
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

test('settings write back to the URL without defaults or lost parameters', () => {
    assert.equal(settingsSearch(DEFAULT_SETTINGS), '');
    assert.equal(
        settingsSearch({ ...DEFAULT_SETTINGS, cinema: true, mute: true }, '?debug=2&gtao=1'),
        '?debug=2&cinema=1&mute=1',
    );
    for (const search of ['?time=golden&lens=1', '?cinema=1&gtao=1&mute=1']) {
        assert.deepEqual(readSettings(settingsSearch(readSettings(search))), readSettings(search));
    }
});

test('every URL setting has a control in the settings panel', () => {
    const controlled = SETTING_CONTROLS.map((control) => control.name).sort();
    assert.deepEqual(controlled, Object.keys(readSettings('')).sort());
});

test('the clock is idle until a feature animates and caps long steps', () => {
    const clock = createAnimationClock();
    assert.equal(clock.active, false);
    const calls = [];
    const remove = clock.add({ update: (elapsed, delta) => calls.push([elapsed, delta]) });
    assert.equal(clock.active, true);
    clock.advance(0.016);
    clock.advance(5);
    assert.deepEqual(calls, [
        [0.016, 0.016],
        [0.016 + MAX_STEP, MAX_STEP],
    ]);
    assert.equal(clock.elapsed.value, 0.016 + MAX_STEP);
    remove();
    assert.equal(clock.active, false);
});

test('evening presets enable bloom and remember a manual opt-out', () => {
    for (const time of ['golden', 'dusk', 'night']) {
        const query = '?time=' + time;
        assert.equal(readPresets(query).lens, true);
        const settings = readSettings(query + '&lens=0');
        assert.equal(settings.lens, false);
        assert.deepEqual(readSettings(settingsSearch(settings)), settings);
    }
});

test('the time button cycles noon, golden, dusk and night', () => {
    assert.equal(nextTime('noon'), 'golden');
    assert.equal(nextTime('golden'), 'dusk');
    assert.equal(nextTime('dusk'), 'night');
    assert.equal(nextTime('night'), 'noon');
});

test('the season opens in winter, follows its link and is independent of the light', () => {
    assert.equal(readPresets('?season=unknown').season, 'winter');
    assert.equal(readPresets('?season=summer').season, 'winter');
    const settings = readSettings('?season=autumn&time=dusk');
    assert.equal(settings.season, 'autumn');
    assert.equal(settings.time, 'dusk');
    assert.equal(settingsSearch(settings), '?season=autumn&time=dusk');
    assert.equal(settingsSearch({ ...settings, season: 'winter' }, '?season=autumn'), '?time=dusk');
    assert.equal(nextSeason('winter'), 'autumn');
    assert.equal(nextSeason('autumn'), 'winter');
});

test('every season and time has a name in each language and an icon', () => {
    for (const { choices } of SETTING_CONTROLS)
        for (const { value } of choices ?? []) {
            assert.ok(LOOK_ICONS[value], value);
            for (const [language, strings] of Object.entries(STRINGS))
                assert.ok(strings[value], `${language}.${value}`);
        }
});
