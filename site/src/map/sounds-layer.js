// The walk's soundscape without the 3D scene: move the listener and hear how
// far each source carries. In development this is where the sound is tuned.
import {
    CLOCK_POSITION,
    SOUND_SOURCES,
    createSoundscape,
    fountainGain,
    strikesForHour,
    WEDDING_BAND,
} from '../environment/soundscape.js';
import { suboticaTime } from '../environment/subotica-time.js';
import { definitions } from '../finds/index.js';
import { setText, t } from '../ui/i18n.js';
import { EYE_HEIGHT } from '../world.js';
import { button, circle, node, text } from './dom.js';

/** @import { Layer, LayerContext } from './layers.js' */
/** @import { Source } from '../environment/soundscape.js' */
/** @import { PlanPoint } from '../ui/plan-map.js' */

const POSITION_KEY = 'sound-test-position';
const NORTH = { x: 0, y: 0, z: -1 };
const STEP = 2;
// Any factor above 1 selects the fast cadence.
const FAST = 2;
/** @type {Record<string, [number, number]>} */
const ARROWS = {
    ArrowUp: [0, -STEP],
    ArrowDown: [0, STEP],
    ArrowLeft: [-STEP, 0],
    ArrowRight: [STEP, 0],
};

/**
 * Where a source is drawn. One that belongs to a find shares the point of the
 * find, though it may be heard from a few metres away, where the players stand.
 * @param {Source} source
 * @returns {PlanPoint}
 */
export function pointOf({ find, position: [x, , z] }) {
    return definitions.find(({ id }) => id === find) ?? { x, z };
}

/**
 * Where a sphere of `radius` around a source meets the listener's ear height:
 * the panner measures distance in 3D.
 * @param {Source} source @param {number} radius
 */
function rangeOnMap(source, radius) {
    return Math.sqrt(Math.max(0, radius ** 2 - (source.position[1] - EYE_HEIGHT) ** 2));
}

/** @returns {[number, number] | null} */
function savedPosition() {
    try {
        return JSON.parse(sessionStorage.getItem(POSITION_KEY) ?? 'null');
    } catch {
        return null;
    }
}

/** @param {HTMLElement} control */
const isPressed = (control) => control.getAttribute('aria-pressed') === 'true';

/** @param {LayerContext} context @returns {Layer} */
export function createSoundsLayer({ plan, group, pins, panel, scene, open, claimSound }) {
    const [west, north, east, south] = scene.bounds;
    const sound = createSoundscape({ muted: true, band: WEDDING_BAND });
    const me = { x: 0, y: EYE_HEIGHT, z: 0 };
    const tower = { x: CLOCK_POSITION[0], z: CLOCK_POSITION[2] };
    // Water shares one scale; the music is a sound of another kind.
    const loudest = Math.max(
        ...SOUND_SOURCES.filter((source) => !source.find).map((source) => source.level),
    );

    // The plan.
    for (const source of SOUND_SOURCES) {
        const point = pointOf(source);
        const far = rangeOnMap(source, source.maxDistance);
        group.append(
            circle('range far', point, far),
            circle('range near', point, rangeOnMap(source, source.refDistance)),
        );
        if (source.label === null) continue;
        const { name = source.name, below = false } = source.label ?? {};
        const edge = { x: point.x, z: point.z + (below ? far : -far) };
        plan.pin(text('span', name, `map-label${below ? ' below' : ''}`), edge, pins, true);
    }
    group.append(circle('tower', tower, 3.5));
    plan.pin(
        text('span', 'clockTower', 'map-label below'),
        { ...tower, z: tower.z + 3.5 },
        pins,
        true,
    );
    const listener = node('button', 'listener');
    listener.type = 'button';
    listener.dataset.i18nLabel = 'listener';
    listener.setAttribute('aria-label', t('listener'));
    const marker = plan.pin(listener, me, pins);

    // The panel.
    /** @type {(() => void)[]} Stop each bell. */
    const resets = [];
    const power = button('soundOn', () => setSound(!isPressed(power)));
    power.className = 'power';
    const rows = node('ul', 'sources');
    const meters = SOUND_SOURCES.map((source) => {
        const { x, z } = pointOf(source);
        const bar = node('meter');
        bar.dataset.i18nLabel = source.name;
        bar.setAttribute('aria-label', t(source.name));
        const value = node('output');
        const visit = button(source.name, () => {
            // Just south of the source, so that it sounds from straight ahead.
            place(x, z + 0.5);
            if (!isPressed(power)) setSound(true);
        });
        const row = node('li', '', [visit, value, bar]);
        const { find } = source;
        if (find) {
            const link = button('showScene', () => open('scenes', find));
            link.className = 'cross-link link';
            row.append(link);
        }
        rows.append(row);
        return { source, bar, value };
    });
    const walk = button('footsteps', toggleWalk);
    const fast = button('fast', () => fast.setAttribute('aria-pressed', String(!isPressed(fast))));
    fast.disabled = true;
    const hour = bell('strikeHour', (onEnd) =>
        sound.strike(strikesForHour(suboticaTime(new Date()).hour), onEnd),
    );
    const chime = bell('landingChime', (onEnd) => sound.chime(onEnd));
    for (const control of [power, walk, fast]) control.setAttribute('aria-pressed', 'false');
    const legend = node(
        'ul',
        'legend',
        /** @type {const} */ ([
            ['near', 'fullLevel'],
            ['far', 'fadesOut'],
            ['tower', 'heardEverywhere'],
        ]).map(([mark, key]) => node('li', '', [node('i', mark), text('span', key)])),
    );
    panel.classList.add('panel');
    panel.append(
        text('p', 'soundsHelp'),
        power,
        text('small', 'phoneSound'),
        text('h2', 'listenHere'),
        text('small', 'levelHelp'),
        rows,
        text('small', 'fountainSeason'),
        text('h2', 'moreSounds'),
        node('div', 'row', [walk, fast, hour, chime]),
        legend,
    );

    function savePosition() {
        try {
            sessionStorage.setItem(POSITION_KEY, JSON.stringify([me.x, me.z]));
        } catch {
            // Without storage a reload starts from the spawn point.
        }
    }

    /** @param {number} x @param {number} z */
    function place(x, z) {
        stand(x, z);
        plan.show(me);
    }

    /** @param {number} x @param {number} z */
    function stand(x, z) {
        me.x = Math.min(Math.max(x, west), east);
        me.z = Math.min(Math.max(z, north), south);
        marker.move(me);
        for (const { source, bar, value } of meters) {
            const [sx, sy, sz] = source.position;
            const distance = Math.hypot(sx - me.x, sy - me.y, sz - me.z);
            const share = fountainGain(source, distance) / (source.find ? source.level : loudest);
            bar.value = share;
            value.textContent = `${Math.round(share * 100)}%`;
        }
        savePosition();
        // While walking `tick` does this; a pause here would restart the step.
        if (!isPressed(walk)) sound.update(me, NORTH, 0, 0);
    }

    listener.addEventListener('pointerdown', (event) =>
        listener.setPointerCapture(event.pointerId),
    );
    listener.addEventListener('pointermove', (event) => {
        if (!listener.hasPointerCapture(event.pointerId)) return;
        const point = plan.pointAt(event);
        place(point.x, point.z);
    });
    listener.addEventListener('keydown', (event) => {
        const move = ARROWS[event.key];
        if (!move) return;
        event.preventDefault();
        place(me.x + move[0], me.z + move[1]);
    });

    /** @param {boolean} on */
    function setSound(on) {
        if (on) claimSound();
        sound.setMuted(!on);
        if (on) sound.resume();
        power.setAttribute('aria-pressed', String(on));
        setText(power, on ? 'soundOff' : 'soundOn');
    }

    /**
     * @param {'strikeHour' | 'landingChime'} key
     * @param {(onEnd: () => void) => (() => void) | undefined} play
     */
    function bell(key, play) {
        /** @type {(() => void) | undefined} */
        let stop;
        function reset() {
            stop?.();
            stop = undefined;
            control.setAttribute('aria-pressed', 'false');
        }
        const control = button(key, () => {
            if (stop) return reset();
            setSound(true);
            stop = play(() => {
                stop = undefined;
                reset();
            });
            if (stop) control.setAttribute('aria-pressed', 'true');
        });
        control.setAttribute('aria-pressed', 'false');
        resets.push(reset);
        return control;
    }

    /** @type {number | null} */
    let last = null;
    /** @param {number} time */
    function tick(time) {
        if (!isPressed(walk)) {
            last = null;
            sound.update(me, NORTH, 0, 0);
            return;
        }
        const delta = last === null ? 0 : Math.min((time - last) / 1000, 0.05);
        last = time;
        sound.update(me, NORTH, delta, isPressed(fast) ? FAST : 1);
        requestAnimationFrame(tick);
    }
    function stopWalk() {
        walk.setAttribute('aria-pressed', 'false');
        fast.setAttribute('aria-pressed', 'false');
        fast.disabled = true;
    }
    function toggleWalk() {
        if (isPressed(walk)) return stopWalk();
        walk.setAttribute('aria-pressed', 'true');
        fast.disabled = false;
        setSound(true);
        if (last === null) requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', () => sound.setHidden(document.hidden));

    // An edit to the sound reloads the page: stay where the listener stood.
    const [x, z] = savedPosition() ?? scene.spawn;
    stand(x, z);
    return {
        selected: me,
        select(item) {
            const source = SOUND_SOURCES.find(({ name }) => name === item);
            if (!source) return;
            const point = pointOf(source);
            place(point.x, point.z + 0.5);
        },
        tap: (point) => place(point.x, point.z),
        silence() {
            for (const reset of resets) reset();
            stopWalk();
            setSound(false);
        },
    };
}
