// The sound test page (sound.html): the walk's soundscape on a plan of the
// streets, without the 3D scene. Sources, ranges and levels come from
// soundscape.js and the map from scene.json, so the page follows every change
// to either.
import {
    CLOCK_POSITION,
    FOUNTAIN_SOURCES,
    createSoundscape,
    fountainGain,
    strikesForHour,
} from '../environment/soundscape.js';
import { EYE_HEIGHT } from '../world.js';

/** @import { PolygonGeometry } from '../types' */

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
 * @template {Element} [T=HTMLElement]
 * @param {string} id
 * @returns {T}
 */
function byId(id) {
    const found = document.getElementById(id);
    if (!found) throw new Error(`sound.html has no #${id}`);
    return /** @type {T} */ (/** @type {unknown} */ (found));
}

/**
 * @param {string} name
 * @param {Record<string, string | number>} attributes
 * @param {string} [text]
 */
function svg(name, attributes, text = '') {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    node.textContent = text;
    return node;
}

/** @param {{ geometry: PolygonGeometry }[]} features */
function outline(features) {
    return features
        .flatMap(({ geometry }) => geometry.coordinates)
        .map((ring) => `M${ring.map(([x, z]) => `${x} ${z}`).join('L')}Z`)
        .join('');
}

/**
 * Where a sphere of `radius` around a source meets the listener's ear height:
 * the panner measures distance in 3D.
 */
function rangeOnMap(source, radius) {
    return Math.sqrt(Math.max(0, radius ** 2 - (source.position[1] - EYE_HEIGHT) ** 2));
}

/** @type {SVGSVGElement} */
const map = byId('map');
/** @type {SVGCircleElement} */
const listener = byId('listener');
const power = byId('power');
// An article around the frame has a title of its own.
document.documentElement.classList.toggle('embedded', window.self !== window.top);

const sound = createSoundscape({ muted: true });
const me = { x: 0, y: EYE_HEIGHT, z: 0 };
const loudest = Math.max(...FOUNTAIN_SOURCES.map((source) => source.level));

const meters = FOUNTAIN_SOURCES.map((source) => {
    const row = document.createElement('label');
    row.className = 'meter';
    const bar = document.createElement('meter');
    const value = document.createElement('output');
    row.append(source.name, bar, value);
    byId('meters').append(row);
    return { source, bar, value };
});

function drawSources() {
    for (const source of FOUNTAIN_SOURCES) {
        const [cx, , cz] = source.position;
        const far = rangeOnMap(source, source.maxDistance);
        byId('ranges').append(
            svg('circle', { class: 'range far', cx, cy: cz, r: far }),
            svg('circle', {
                class: 'range near',
                cx,
                cy: cz,
                r: rangeOnMap(source, source.refDistance),
            }),
        );
        // Names go above the circles; the south bowl's goes below and to the
        // left, clear of the north bowl and the clock tower.
        const above = !source.name.includes('south');
        byId('labels').append(
            svg(
                'text',
                above
                    ? { x: cx, y: cz - far - 2, 'text-anchor': 'middle' }
                    : { x: cx + 12, y: cz + far + 7, 'text-anchor': 'end' },
                source.name,
            ),
        );
    }
    const [x, , z] = CLOCK_POSITION;
    byId('labels').append(
        svg('circle', { class: 'tower', cx: x, cy: z, r: 3.5 }),
        svg('text', { x: x + 6, y: z + 2 }, 'Clock tower'),
    );
}

/** @param {number[]} bounds West, north, east and south edges of the scene. */
function start([west, north, east, south], spawn) {
    /** @param {number} x @param {number} z */
    function place(x, z) {
        me.x = Math.min(Math.max(x, west), east);
        me.z = Math.min(Math.max(z, north), south);
        listener.setAttribute('cx', String(me.x));
        listener.setAttribute('cy', String(me.z));
        for (const { source, bar, value } of meters) {
            const [sx, sy, sz] = source.position;
            const distance = Math.hypot(sx - me.x, sy - me.y, sz - me.z);
            const share = fountainGain(source, distance) / loudest;
            bar.value = share;
            value.textContent = `${Math.round(share * 100)}%`;
        }
        sessionStorage.setItem(POSITION_KEY, JSON.stringify([me.x, me.z]));
        sound.update(me, NORTH, 0, 0);
    }

    /** @param {PointerEvent} event */
    function follow(event) {
        const matrix = map.getScreenCTM();
        if (!matrix) return;
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        place(point.x, point.y);
    }
    map.addEventListener('pointerdown', (event) => {
        map.setPointerCapture(event.pointerId);
        follow(event);
    });
    map.addEventListener('pointermove', (event) => {
        if (map.hasPointerCapture(event.pointerId)) follow(event);
    });
    map.addEventListener('keydown', (event) => {
        const move = ARROWS[event.key];
        if (!move) return;
        event.preventDefault();
        place(me.x + move[0], me.z + move[1]);
    });

    const spots = [
        { name: 'Start of the walk', x: spawn[0], z: spawn[1] },
        // Just south of the source, so that it sounds from straight ahead.
        ...FOUNTAIN_SOURCES.map(({ name, position }) => ({
            name,
            x: position[0],
            z: position[2] + 0.5,
        })),
        { name: 'Under the tower', x: CLOCK_POSITION[0], z: CLOCK_POSITION[2] },
    ];
    for (const { name, x, z } of spots) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.addEventListener('click', () => place(x, z));
        byId('spots').append(button);
    }

    // An edit to the sound reloads the page: stay where the listener stood.
    const saved = sessionStorage.getItem(POSITION_KEY);
    const [x, z] = saved ? JSON.parse(saved) : spawn;
    place(x, z);
}

/** @param {boolean} on */
function setSound(on) {
    sound.setMuted(!on);
    if (on) sound.resume();
    power.setAttribute('aria-pressed', String(on));
    power.textContent = on ? 'Turn sound off' : 'Turn sound on';
}

/** @param {HTMLElement} button */
function isPressed(button) {
    return button.getAttribute('aria-pressed') === 'true';
}

power.addEventListener('click', () => setSound(!isPressed(power)));
byId('hour').addEventListener('click', () => {
    setSound(true);
    sound.strike(strikesForHour(new Date().getHours()));
});
byId('chime').addEventListener('click', () => {
    setSound(true);
    sound.chime();
});

const walk = byId('walk');
const fast = byId('fast');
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
walk.addEventListener('click', () => {
    const walking = !isPressed(walk);
    walk.setAttribute('aria-pressed', String(walking));
    if (walking) {
        setSound(true);
        if (last === null) requestAnimationFrame(tick);
    }
});
fast.addEventListener('click', () => fast.setAttribute('aria-pressed', String(!isPressed(fast))));
document.addEventListener('visibilitychange', () => sound.setHidden(document.hidden));
import.meta.hot?.on('scene:updated', () => location.reload());

try {
    const response = await fetch(new URL('scene.json', document.baseURI));
    if (!response.ok) throw new Error(`scene.json: HTTP ${response.status}`);
    const scene = await response.json();
    const [west, north, east, south] = scene.bounds;
    map.setAttribute('viewBox', `${west} ${north} ${east - west} ${south - north}`);
    byId('houses').setAttribute('d', outline(scene.buildings));
    byId('basins').setAttribute(
        'd',
        outline(scene.surfaces.filter((surface) => surface.kind === 'fountain')),
    );
    drawSources();
    start(scene.bounds, scene.spawn);
} catch (error) {
    const message = byId('error');
    message.textContent = `The map did not load. ${error instanceof Error ? error.message : error}`;
    message.hidden = false;
}
