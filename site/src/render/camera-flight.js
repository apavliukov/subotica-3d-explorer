// P6.2 opening flight: a high orbit over the four courts, a pass by the
// tower clock, a glide across Liberty Square and a landing at the spawn.
//
// Positions follow a uniform Catmull–Rom spline through FLIGHT_KEYS. Each key
// has a time; a monotone cubic maps time to the spline parameter, so speed
// changes smoothly between keys and eases in and out at both ends. The look
// target follows its own spline with the same parameter.
//
// World axes: x east, y up, z south. Heights in metres.
import {
    BufferGeometry,
    CatmullRomCurve3,
    DoubleSide,
    Float32BufferAttribute,
    Group,
    Mesh,
    MeshBasicMaterial,
    MeshLambertMaterial,
    PlaneGeometry,
    Vector3,
} from 'three';

// The last key is the spawn and the reset view; main.js passes both in, so
// the flight always lands exactly where the walk starts.
// The orbit stays tight and looks steeply down, so the frame holds the
// 300 m study square and the horizon stays near the top edge.
export const FLIGHT_KEYS = [
    { time: 0, position: [-88, 100, 88], target: [0, 0, -5] },
    { time: 3.5, position: [0, 98, 124], target: [0, 2, -5] },
    { time: 7, position: [88, 92, 84], target: [0, 6, -10] },
    { time: 10.5, position: [94, 64, -38], target: [1, 36, -24] },
    // Just above the clock, about 45 m out from the north and east faces.
    { time: 13, position: [36, 56, -56], target: [1, 45, -24] },
    { time: 15.5, position: [6, 15, -72], target: [-22, 9, -48] },
    { time: 17.5, position: [-33, 6, -80], target: [-12, 14, -40] },
];
export const LANDING_SECONDS = 2.5;
// Seconds before the end when the closing chime may sound (P6.3).
export const CHIME_LEAD = 0.5;

// Fog while walking, and a long, thin haze in the air. Linear fog that ends
// close to the camera paints a flat band of pure fog colour under the
// horizon; spread over 2.6 km the ground fades into the sky instead.
const STREET_FOG = { near: 120, far: 390 };
const AERIAL_FOG = { near: 90, far: 2600 };

// Fritsch–Carlson monotone cubic through (xs[i], ys[i]) with flat ends.
function monotoneCubic(xs, ys) {
    const n = xs.length;
    const slopes = [];
    for (let i = 0; i < n - 1; i++) slopes.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    const tangents = [0];
    for (let i = 1; i < n - 1; i++) {
        const [a, b] = [slopes[i - 1], slopes[i]];
        if (a * b <= 0) tangents.push(0);
        else {
            const [ha, hb] = [xs[i] - xs[i - 1], xs[i + 1] - xs[i]];
            // Weighted harmonic mean keeps the curve monotone on uneven spacing.
            tangents.push((3 * (ha + hb)) / ((2 * hb + ha) / a + (hb + 2 * ha) / b));
        }
    }
    tangents.push(0);
    return (x) => {
        if (x <= xs[0]) return ys[0];
        if (x >= xs[n - 1]) return ys[n - 1];
        let i = 0;
        while (x > xs[i + 1]) i++;
        const h = xs[i + 1] - xs[i];
        const t = (x - xs[i]) / h;
        const t2 = t * t;
        const t3 = t2 * t;
        return (
            (2 * t3 - 3 * t2 + 1) * ys[i] +
            (t3 - 2 * t2 + t) * h * tangents[i] +
            (-2 * t3 + 3 * t2) * ys[i + 1] +
            (t3 - t2) * h * tangents[i + 1]
        );
    };
}

// The path from the first key to `spawn`, looking at `spawnTarget` on arrival.
export function createFlightPath(spawn, spawnTarget, keys = FLIGHT_KEYS) {
    const duration = keys[keys.length - 1].time + LANDING_SECONDS;
    const all = [...keys, { time: duration, position: spawn, target: spawnTarget }];
    const curve = (points) =>
        new CatmullRomCurve3(
            points.map((p) => new Vector3(...p)),
            false,
            'catmullrom',
            0.5,
        );
    const positions = curve(all.map((key) => key.position));
    const targets = curve(all.map((key) => key.target));
    const parameter = monotoneCubic(
        all.map((key) => key.time),
        all.map((_, i) => i / (all.length - 1)),
    );
    return {
        duration,
        // Writes the camera position and look target at `seconds` into the vectors.
        at(seconds, position = new Vector3(), target = new Vector3()) {
            const u = parameter(seconds);
            positions.getPoint(u, position);
            targets.getPoint(u, target);
            return { position, target };
        },
    };
}

// From the orbit the 1.1 km ground plane would end inside the view, and the
// sky below the horizon is darker than the fog. A wide plane just under the
// ground carries the fogged ground out to the horizon while the flight runs.
// The sky darkens right above the horizon, which leaves a hard pale band;
// a haze ring in the fog colour fades from the horizon up to about 20°.
export const HORIZON_SIZE = 60000;
export const FLIGHT_FAR = 40000;
const HAZE_RADIUS = 20000;
// Elevation in degrees and haze opacity, from below the horizon upward.
const HAZE = [
    [-6, 1],
    [0, 1],
    [1.5, 0.95],
    [4, 0.78],
    [8, 0.48],
    [13, 0.2],
    [20, 0],
];

function hazeRing(color) {
    const segments = 96;
    const positions = [];
    const colors = [];
    const index = [];
    for (const [degrees, alpha] of HAZE) {
        const y = HAZE_RADIUS * Math.tan((degrees * Math.PI) / 180);
        for (let i = 0; i <= segments; i++) {
            const angle = (2 * Math.PI * i) / segments;
            positions.push(HAZE_RADIUS * Math.cos(angle), y, HAZE_RADIUS * Math.sin(angle));
            colors.push(color.r, color.g, color.b, alpha);
        }
    }
    for (let row = 0; row < HAZE.length - 1; row++) {
        for (let i = 0; i < segments; i++) {
            const a = row * (segments + 1) + i;
            const b = a + segments + 1;
            index.push(a, b, a + 1, a + 1, b, b + 1);
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
    geometry.setIndex(index);
    const ring = new Mesh(
        geometry,
        new MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            fog: false,
            side: DoubleSide,
            // three.js mixes fog in after tone mapping, so the ring skips it too and
            // meets the fogged ground in exactly the same colour.
            toneMapped: false,
        }),
    );
    ring.name = 'Flight haze';
    // The camera moves 150 m inside a 20 km ring: the elevations hold to 0.5°.
    ring.frustumCulled = false;
    return ring;
}

// The ground plane and the haze ring, both in the colour of `fog`.
export function createHorizon(fog) {
    const horizon = new Group();
    horizon.name = 'Flight horizon';
    const plane = new Mesh(
        new PlaneGeometry(HORIZON_SIZE, HORIZON_SIZE),
        new MeshLambertMaterial({ color: 0xa7a58e }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.4;
    horizon.add(plane, hazeRing(fog.color));
    return horizon;
}

// Fog that thins with height, so the orbit is not washed out.
export function fogAt(height) {
    const k = Math.min(Math.max((height - 15) / 60, 0), 1);
    const s = k * k * (3 - 2 * k);
    return {
        near: STREET_FOG.near + (AERIAL_FOG.near - STREET_FOG.near) * s,
        far: STREET_FOG.far + (AERIAL_FOG.far - STREET_FOG.far) * s,
    };
}

// An animation-clock feature that moves `camera` along `path`. `onEnd`
// runs once, after the last frame or on skip. `onChime` runs once, shortly
// before landing.
export function createCameraFlight(camera, path, { onEnd = () => {}, onChime = () => {} } = {}) {
    const position = new Vector3();
    const target = new Vector3();
    /** @type {number | null} */
    let start = null;
    let done = false;
    let chimed = false;
    const lens = { near: camera.near, far: camera.far };

    // A far plane that reaches the horizon, with a near plane pushed out with
    // height to keep depth precision. The walking lens returns on landing.
    function place(seconds) {
        path.at(seconds, position, target);
        camera.position.copy(position);
        camera.lookAt(target);
        const landed = seconds >= path.duration;
        camera.near = landed ? lens.near : Math.min(Math.max(position.y * 0.02, lens.near), 2);
        camera.far = landed ? lens.far : FLIGHT_FAR;
        camera.updateProjectionMatrix();
    }

    function finish() {
        if (done) return;
        done = true;
        place(path.duration);
        onEnd();
    }

    place(0);
    return {
        get done() {
            return done;
        },
        update(elapsed) {
            if (done) return;
            const from = (start ??= elapsed);
            const seconds = elapsed - from;
            if (!chimed && seconds >= path.duration - CHIME_LEAD) {
                chimed = true;
                onChime();
            }
            if (seconds >= path.duration) finish();
            else place(seconds);
        },
        skip: finish,
    };
}
