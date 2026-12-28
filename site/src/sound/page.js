// The sound test page (sound.html): the walk's soundscape on a plan of the
// streets, without the 3D scene. Sources, ranges and levels come from
// soundscape.js and the map from scene.json, so the page follows every change
// to either.
import {
    CLOCK_POSITION,
    FOUNTAIN_SOURCES,
    WEDDING_BAND,
    createSoundscape,
    fountainGain,
    strikesForHour,
} from '../environment/soundscape.js';
import { EYE_HEIGHT } from '../world.js';

/** @import { PolygonGeometry } from '../types' */

const POSITION_KEY = 'sound-test-position';
// The one site that _headers lets embed the page.
const EMBEDDER = 'https://pavliukov.com';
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
const embedded = window.self !== window.top;
document.documentElement.classList.toggle('embedded', embedded);
// The map is small in a frame and wherever page.css narrows the columns.
const narrow = matchMedia('(max-width: 860px)');
const hasSmallMap = () => embedded || narrow.matches;

const sound = createSoundscape({ muted: true, band: WEDDING_BAND });
const sources = [...FOUNTAIN_SOURCES, WEDDING_BAND];
const me = { x: 0, y: EYE_HEIGHT, z: 0 };
const loudest = Math.max(...FOUNTAIN_SOURCES.map((source) => source.level));

const meters = sources.map((source) => {
    const row = document.createElement('label');
    row.className = 'meter';
    const bar = document.createElement('meter');
    const value = document.createElement('output');
    row.append(source.name, bar, value);
    byId('meters').append(row);
    return { source, bar, value };
});

function drawRanges() {
    for (const source of sources) {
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
    }
}

function drawLabels() {
    const small = hasSmallMap();
    document.documentElement.classList.toggle('small-map', small);
    const [x, , z] = CLOCK_POSITION;
    byId('labels').replaceChildren(svg('circle', { class: 'tower', cx: x, cy: z, r: 3.5 }));
    if (small) {
        labelSmallMap();
        return;
    }
    for (const source of sources) {
        const [cx, , cz] = source.position;
        const far = rangeOnMap(source, source.maxDistance);
        // Names go above the circles; the south bowl's goes below and to the
        // left, clear of the north bowl and the clock tower, and the band's
        // below, clear of both.
        const above = !source.name.includes('south');
        const band = source === WEDDING_BAND;
        byId('labels').append(
            svg(
                'text',
                above
                    ? { x: cx, y: band ? cz + far + 7 : cz - far - 2, 'text-anchor': 'middle' }
                    : { x: cx + 2, y: cz + far + 7, 'text-anchor': 'end' },
                source.name,
            ),
        );
    }
    byId('labels').append(svg('text', { x: x + 6, y: z + 2 }, 'Clock tower'));
}

/**
 * Names for a small map, where the text keeps its size on screen while the map
 * shrinks. Each is centred on its source, with offsets in em, and the two
 * bowls of the Blue Fountain share one.
 */
function labelSmallMap() {
    /** @param {string} name @param {number} x @param {number} y @param {boolean} above */
    const label = (name, x, y, above) =>
        byId('labels').append(
            svg('text', { x, y, dy: above ? '-0.35em' : '1.1em', 'text-anchor': 'middle' }, name),
        );
    const named = new Set();
    for (const source of sources) {
        const name = source.name.split(',')[0];
        if (named.has(name)) continue;
        named.add(name);
        const [x, , z] = source.position;
        const far = rangeOnMap(source, source.maxDistance);
        // The small basin and the band are close to the Blue Fountain's
        // circles above them.
        const above = name !== 'Small basin' && source !== WEDDING_BAND;
        label(name, x, above ? z - far : z + far, above);
    }
    label('Clock tower', CLOCK_POSITION[0], CLOCK_POSITION[2] + 3.5, false);
    fitLabels();
}

/**
 * Sets `--px`, one screen pixel in map units, for the sizes in page.css, and
 * moves the names that would then cross the edge of the map back inside.
 */
function fitLabels() {
    const scale = map.getScreenCTM()?.a;
    if (!scale || !hasSmallMap()) return;
    map.style.setProperty('--px', String(1 / scale));
    const { x: west, width } = map.viewBox.baseVal;
    const margin = 5 / scale;
    /** @type {NodeListOf<SVGTextElement>} */
    const names = map.querySelectorAll('#labels text');
    for (const name of names) {
        name.removeAttribute('dx');
        const box = name.getBBox();
        const left = Math.max(0, west + margin - box.x);
        const right = Math.max(0, box.x + box.width + margin - (west + width));
        name.setAttribute('dx', String(left - right));
    }
}

/**
 * In one column the sound button goes above the map. It moves in the document
 * rather than in CSS, so that the Tab key follows the order on screen.
 */
function placePowerButton() {
    const panel = power.parentElement;
    const oneColumn = matchMedia('(max-width: 620px)');
    const place = () => {
        const focused = document.activeElement === power;
        if (oneColumn.matches) map.before(power);
        else panel?.prepend(power);
        if (focused) power.focus();
    };
    oneColumn.addEventListener('change', place);
    place();
}

/**
 * Tells the page around the frame how tall the content is, now and after every
 * change. It measures <main>: the document is never shorter than the frame, so
 * its height could not make the frame smaller.
 */
function reportHeight() {
    const main = byId('power').closest('main');
    if (!main) return;
    new ResizeObserver(() => {
        const height = Math.ceil(main.getBoundingClientRect().height);
        window.parent.postMessage({ type: 'subotica-sound:height', height }, EMBEDDER);
    }).observe(main);
}

placePowerButton();
if (embedded) reportHeight();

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
            // Fountains share one scale; the music is a sound of another kind.
            const full = source === WEDDING_BAND ? source.level : loudest;
            const share = fountainGain(source, distance) / full;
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
        ...sources.map(({ name, position }) => ({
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

/**
 * @param {HTMLElement} button
 * @param {(onEnd: () => void) => (() => void) | undefined} play
 */
function bindBell(button, play) {
    /** @type {(() => void) | undefined} */
    let stop;
    function reset() {
        stop = undefined;
        button.setAttribute('aria-pressed', 'false');
    }
    button.addEventListener('click', () => {
        if (stop) {
            stop();
            reset();
            return;
        }
        setSound(true);
        stop = play(reset);
        if (stop) button.setAttribute('aria-pressed', 'true');
    });
}

bindBell(byId('hour'), (onEnd) => sound.strike(strikesForHour(new Date().getHours()), onEnd));
bindBell(byId('chime'), (onEnd) => sound.chime(onEnd));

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
    fast.toggleAttribute('disabled', !walking);
    if (!walking) fast.setAttribute('aria-pressed', 'false');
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
    drawRanges();
    drawLabels();
    narrow.addEventListener('change', drawLabels);
    new ResizeObserver(fitLabels).observe(map);
    start(scene.bounds, scene.spawn);
} catch (error) {
    const message = byId('error');
    message.textContent = `The map did not load. ${error instanceof Error ? error.message : error}`;
    message.hidden = false;
}
