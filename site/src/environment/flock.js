import { contactShadows } from './contact-shadows.js';
import {
    BoxGeometry,
    Matrix4,
    InstancedMesh,
    Object3D,
    Sphere,
    SphereGeometry,
    Vector3,
} from 'three';
import { detailGeometry, livingMaterial } from '../kit/detail-mesh.js';

const count = 12;
const tau = 2 * Math.PI;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);

// Two feeding spots on the paving between the garden rail and the fountain.
// In winter the tent stands between them and the south-west.
const roosts = [
    [-27.4, -50.2],
    [-30.6, -59.3],
];
// Disturbed birds climb away from the tent and swing along its side.
const escape = [
    [0.93, 0.37],
    [0.82, -0.57],
];
const swing = [0.57, 0.82];
function encounter(index) {
    const [x, z] = roosts[index];
    let start = -Infinity;
    let armed = true;
    let direction = 1;
    let from = 0,
        to = 0;
    return {
        reset() {
            start = -Infinity;
            armed = true;
            direction = 1;
            from = to = 0;
        },
        update(t, visitor) {
            if (visitor) {
                const d = Math.hypot(visitor.x - x, visitor.z - z);
                if (d > 5.6) armed = true;
                if (armed && d < 3.6 && t - start > 5) {
                    armed = false;
                    start = t;
                    direction = visitor.x < x ? 1 : -1;
                    from = to;
                    to = direction * (index === 0 ? 0.72 : 1.05);
                }
            }
            return { x, z, direction, age: t - start, from, to };
        },
    };
}

function body() {
    const oval = (w, h, d, x, y, z) =>
        new SphereGeometry(1, 8, 6).scale(w, h, d).translate(x, y, z);
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const parts = [
        [oval(0.087, 0.086, 0.148, 0, 0.132, 0), 0x707888],
        [oval(0.065, 0.091, 0.063, 0, 0.201, 0.084), 0x30545a],
        [oval(0.061, 0.064, 0.067, 0, 0.269, 0.11), 0x424961],
        [new BoxGeometry(0.032, 0.027, 0.066).translate(0, 0.262, 0.185), 0xc79867],
        [new BoxGeometry(0.119, 0.026, 0.134).rotateX(0.19).translate(0, 0.135, -0.146), 0x343946],
    ];
    for (const side of [-1, 1])
        parts.push(
            [oval(0.011, 0.011, 0.011, side * 0.055, 0.281, 0.133), 0x171721],
            [new BoxGeometry(0.014, 0.076, 0.016).translate(side * 0.036, 0.043, 0), 0xaa5143],
            [new BoxGeometry(0.019, 0.012, 0.058).translate(side * 0.036, 0.008, 0.016), 0xaa5143],
        );
    return detailGeometry(parts);
}

// Follow the original clock pass, then peel away towards the paving.
function orbit(t, i) {
    const a = t * 0.45 + 1.12;
    const high = smooth(clamp(-t / 7));
    const phase = (i * tau) / count;
    const r = 2.5 + (i % 3) * 0.22;
    return new Vector3(
        -21 + 14 * Math.cos(a) + 35 * high + r * Math.cos(phase),
        10 +
            2 * Math.sin(2 * a) +
            43 * high +
            [-0.9, 0.45, 1.3, -0.2][i % 4] +
            0.28 * Math.sin(t * 2 + i),
        -43 + 9 * Math.sin(a) - 4 * high + r * Math.sin(phase),
    );
}

function location(t, i, group) {
    const angle = i * 2.4;
    const r = 0.48 + (i % 3) * 0.4;
    const p = new Vector3(group.x + r * Math.cos(angle), 0, group.z + 1.22 * r * Math.sin(angle));
    const elapsed = group.age - (i % 6) * 0.085;
    const u = clamp(elapsed / 4.4);
    const arc = u === 1 ? 0 : Math.sin(Math.PI * u);
    p.x += group.from + (group.to - group.from) * smooth(u);
    const away = 4.8 * arc;
    const sideways = group.direction * (3.5 + 0.24 * (i % 3)) * Math.sin(tau * u) * arc;
    const [east, south] = escape[i < 6 ? 0 : 1];
    p.x += east * away + swing[0] * sideways;
    p.z += south * away + swing[1] * sideways;
    p.y = (3.3 + 0.32 * (i % 4)) * arc;
    const landing = smooth(clamp((t - (i < 6 ? -4.3 : 1.7) - (i % 6) * 0.1) / 3.6));
    if (landing < 1) p.lerp(orbit(t, i), 1 - landing);
    return p;
}

export function makeFlock(scene) {
    const birds = new InstancedMesh(body(), livingMaterial, count);
    const wing = detailGeometry([
        [new BoxGeometry(0.18, 0.036, 0.16).translate(0.09, 0, 0), 0x8993a3],
        [new BoxGeometry(0.16, 0.025, 0.107).rotateY(0.34).translate(0.22, 0, -0.057), 0x3e4558],
    ]);
    const wings = new InstancedMesh(wing, livingMaterial, count * 2);
    const shade = contactShadows('Pigeon contact shadows', count);
    birds.name = 'Liberty Square pigeons';
    for (const batch of [birds, wings, shade]) batch.frustumCulled = false;
    birds.add(wings, shade);
    scene.add(birds);
    const groups = roosts.map((_, i) => encounter(i));
    const part = new Object3D();
    const transform = new Matrix4();
    const bounds = new Sphere(new Vector3(), 0.51);
    return {
        reset() {
            for (const group of groups) group.reset();
        },
        show(t, view, warm, visitor) {
            const states = groups.map((g, i) =>
                g.update(t, t >= (i === 0 ? 0 : 5.8) ? visitor : null),
            );
            let visible = warm;
            for (let i = 0; i < count; i++) {
                const group = states[Math.floor(i / 6)];
                const p = location(t, i, group);
                bounds.center.copy(p);
                if (view?.intersectsSphere(bounds)) visible = true;
                const next = location(t + 0.025, i, { ...group, age: group.age + 0.025 });
                const flying = clamp(p.y * 3);
                const resting = i * 2.4 + 0.27 * Math.sin(t * 1.3 + i);
                const turn = Math.atan2(next.x - p.x, next.z - p.z) - resting;
                const heading = resting + flying * Math.atan2(Math.sin(turn), Math.cos(turn));
                const peck = (1 - flying) * Math.max(0, Math.sin(t * 3.1 + i * 4)) ** 6;
                part.position.copy(p);
                part.rotation.set(0.72 * peck, heading, 0, 'YXZ');
                part.scale.set(1, 1, 1);
                part.updateMatrix();
                transform.copy(part.matrix);
                birds.setMatrixAt(i, transform);
                const glide = smooth(clamp((Math.sin(t * 2.3 + i) + 0.8) / 0.9));
                const flap =
                    0.15 + 0.95 * Math.max(glide, 1 - clamp(p.y / 3)) * Math.sin(t * 29 + i * 2.4);
                for (const side of [-1, 1]) {
                    part.position.set(0, 0.148, 0);
                    part.rotation.set(
                        0,
                        side > 0 ? 0 : Math.PI,
                        -1.23 * (1 - flying) + flap * flying,
                        'YXZ',
                    );
                    part.scale.set(0.32 + 0.68 * flying, 1, 1);
                    part.updateMatrix();
                    part.matrix.premultiply(transform);
                    wings.setMatrixAt(2 * i + (side > 0 ? 1 : 0), part.matrix);
                }
                part.position.set(p.x, 0.005, p.z);
                part.rotation.set(0, heading, 0);
                part.scale.set(0.19 * (1 - flying), 1, 0.28 * (1 - flying));
                part.updateMatrix();
                shade.setMatrixAt(i, part.matrix);
            }
            birds.visible = visible;
            for (const batch of [birds, wings, shade]) batch.instanceMatrix.needsUpdate = true;
            return visible;
        },
    };
}
export { body as pigeonBody };
