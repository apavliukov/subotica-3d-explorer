import { complexion, hairColour, outerwear } from './npc-colours.js';
import { contactShadows } from './contact-shadows.js';
import {
    CylinderGeometry,
    SphereGeometry,
    InstancedMesh,
    MeshStandardMaterial,
    Object3D,
    Color,
    Sphere,
    Vector3,
} from 'three';
import { headOvals } from './npc-head.js';
import { gait, population, pose } from './square-paths.js';

// Coat, scarf, hair, trousers, complexion, hip height, shoulder width.
const outfits = [
    [0xc14e35, 0xf7be65, 0x382628, 0x344052, 0xc98e69, 0.892, 0.38],
    [0x32577c, 0xf0ddbb, 0x965637, 0x25283d, 0xd89f79, 0.854, 0.36],
    [0x287766, 0x273048, 0x352f32, 0x3e4454, 0x75432f, 0.91, 0.42],
    [0xe5a535, 0x8c3935, 0x66554a, 0x324062, 0xf1c4a1, 0.87, 0.36],
    [0x793854, 0xf2c581, 0x3e2619, 0x372f3a, 0x945438, 0.84, 0.35],
    [0x505f72, 0xbd6845, 0xc3b9a4, 0x463830, 0xe3a981, 0.9, 0.43],
    [0x957354, 0x303c49, 0x211d20, 0x223345, 0x59372b, 0.93, 0.44],
    [0x4393a4, 0xf3dbba, 0x63361d, 0x353550, 0xd69e78, 0.86, 0.37],
    [0x9d4032, 0x343348, 0xc4915c, 0x423231, 0xe9ae90, 0.89, 0.39],
    [0xe2c4a4, 0x27647a, 0x452815, 0x344263, 0xae7755, 0.85, 0.34],
    [0x435889, 0xf3b03e, 0x2a201e, 0x313a40, 0x83472f, 0.94, 0.42],
    [0x586b39, 0xdab587, 0x753c28, 0x493a38, 0xdeaa87, 0.88, 0.38],
    [0x245a71, 0xe9be67, 0x412e26, 0x30343d, 0xd7976e, 0.87, 0.38],
    [0xba6839, 0x324f4c, 0xd0b795, 0x343250, 0xefbe96, 0.91, 0.41],
    [0x6f3d59, 0xf4cfaa, 0x312624, 0x303146, 0xba845f, 0.84, 0.36],
    [0x355e4d, 0xdb7646, 0x877976, 0x493d42, 0xe4af8b, 0.88, 0.39],
];

const styles = [
    'short',
    'long',
    'curls',
    'bun',
    'long',
    'short',
    'short',
    'bun',
    'long',
    'curls',
    'short',
    'long',
];
const clothes = outfits.map(([coat, scarf, hair, pants, skin, height, width]) => [
    outerwear(coat),
    scarf,
    hairColour(hair),
    pants,
    complexion(skin),
    height,
    width,
]);
const heads = clothes.map(([, , hair, , skin], i) =>
    headOvals(skin, hair, styles[i % styles.length]),
);
const footClearance = 0.078;
const dresses = new Set([1, 4, 7, 9]);

// Time here is distance along a walk expressed in seconds of steady movement.
// Sample each planted foot at mid-stance so the shoe stays fixed on the paving.
export function foot(i, time, side) {
    const { cadence, offset } = gait(i, 0);
    const phase = (((time * cadence + offset + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
    const swing = Math.max(0, (phase - 0.56) / 0.44);
    const at = time + (-phase + 0.28 + swing * swing * (3 - 2 * swing)) / cadence;
    const { x, z, bearing } = pose(i, at);
    return {
        x: x - side * 0.095 * Math.sin(bearing),
        z: z + side * 0.095 * Math.cos(bearing),
        bearing,
        lift: footClearance * Math.sin(Math.PI * swing) ** 2,
    };
}

export function walkers(scene) {
    const material = new MeshStandardMaterial();
    material.userData.snowless = true;
    const mesh = new InstancedMesh(
        new SphereGeometry(1, 8, 6),
        material,
        heads.reduce((sum, head) => sum + head.length, population * 6),
    );
    const clothesMesh = new InstancedMesh(
        new CylinderGeometry(0.38, 0.5, 1, 8),
        material,
        population * 9 + dresses.size,
    );
    for (const batch of [mesh, clothesMesh]) {
        batch.frustumCulled = false;
        batch.receiveShadow = true;
    }
    mesh.name = 'Liberty Square pedestrians';
    clothesMesh.name = 'Pedestrian clothing';
    mesh.add(clothesMesh);
    const shadows = contactShadows('Pedestrian contact shadows', population * 2);
    mesh.add(shadows);
    scene.add(mesh);
    const bounds = Array.from({ length: population }, () => new Sphere(new Vector3(), 1.1));
    const part = new Object3D();
    const up = new Vector3(0, 1, 0);
    const color = new Color();
    function place(batch, p, w, h, d, paint, angle, axis = null, tilt = 0) {
        part.position.copy(p);
        part.scale.set(w, h, d);
        if (axis) part.quaternion.setFromUnitVectors(up, axis);
        else part.rotation.set(0, -angle, tilt);
        part.updateMatrix();
        batch.setMatrixAt(batch.count, part.matrix);
        if (!batch.instanceColor?.version) batch.setColorAt(batch.count, color.setHex(paint));
        batch.count++;
    }
    function limb(a, b, width, paint) {
        const axis = b.clone().sub(a);
        place(
            clothesMesh,
            a.clone().lerp(b, 0.5),
            width,
            axis.length() + 0.046,
            width,
            paint,
            0,
            axis.normalize(),
        );
    }
    function update(t) {
        mesh.count = clothesMesh.count = 0;
        bounds.forEach((bound, i) => {
            const { time, cadence, offset } = gait(i, t);
            const { x, z, bearing: a } = pose(i, time);
            bound.center.set(x, 0.9, z);
            const forward = new Vector3(Math.cos(a), 0, Math.sin(a));
            const across = new Vector3(-forward.z, 0, forward.x);
            const phase = 2 * Math.PI * (time * cadence + offset);
            const [coat, scarf, , pants, skin, height, width] = clothes[i];
            // Rise over the supporting foot and shift weight towards it.
            const stride = Math.cos(phase - 0.18);
            const sway = -0.026 * Math.sin(phase - 0.18);
            const y = height - 0.019 * Math.cos(2 * (phase - 0.18));
            const shoulders = a - 0.105 * stride;
            const point = (h, s = 0, f = 0) =>
                new Vector3(x, y + h, z)
                    .addScaledVector(across, s + sway)
                    .addScaledVector(forward, f);
            place(clothesMesh, point(0.205), 0.32, 0.59, width + 0.04, coat, shoulders);
            place(mesh, point(0.45), 0.15, 0.097, width / 2 + 0.082, coat, shoulders);
            place(mesh, point(0.528), 0.139, 0.075, 0.163, scarf, shoulders);
            for (const [f, h, s, rx, ry, rz, paint] of heads[i]) {
                place(mesh, point(0.69 + h, s, 0.022 + f), rx, ry, rz, paint, a);
            }
            const dress = dresses.has(i);
            let front = -Infinity,
                back = Infinity;
            for (const side of [-1, 1]) {
                const f = foot(i, time, side);
                const ankle = new Vector3(f.x, 0.085 + f.lift, f.z);
                place(
                    mesh,
                    new Vector3(
                        f.x + 0.045 * Math.cos(f.bearing),
                        0.048 + f.lift,
                        f.z + 0.045 * Math.sin(f.bearing),
                    ),
                    0.14,
                    0.048,
                    0.072,
                    0x302c2c,
                    f.bearing,
                );
                // Shrink the contact patch continuously through toe-off.
                const contact = 1 - f.lift / footClearance;
                part.position.y = 0.004;
                part.scale.set(0.34 * contact, 1, 0.235 * contact);
                part.updateMatrix();
                shadows.setMatrixAt(2 * i + (side > 0 ? 1 : 0), part.matrix);
                const hip = point(0, side * 0.095);
                const axis = ankle.clone().sub(hip);
                const bend = Math.sqrt(
                    Math.max(0.001, (height * 0.468) ** 2 - axis.lengthSq() / 4),
                );
                axis.normalize();
                const knee = hip
                    .clone()
                    .lerp(ankle, 0.5)
                    .addScaledVector(
                        forward.clone().addScaledVector(axis, -forward.dot(axis)).normalize(),
                        bend,
                    );
                if (dress) {
                    // Follow the thighs with the hem and omit the hidden part of each leg.
                    const hem = hip.clone().lerp(knee, Math.min(1, 0.29 / (hip.y - knee.y)));
                    const reach = forward.dot(hem) - forward.dot(hip);
                    front = Math.max(front, reach);
                    back = Math.min(back, reach);
                    limb(hem.lerp(hip, 0.24), knee, 0.14, pants);
                } else limb(point(-0.068, side * 0.084), knee, 0.157, pants);
                limb(knee, ankle, 0.132, pants);

                // Opposite arm leads. The elbow trails the wrist as it swings forward.
                const swing = side * stride;
                const reach = side * (width / 2 + 0.038);
                const shoulder = point(0.417, (side * width) / 2, 0.02 * swing);
                const elbow = point(0.133 + 0.021 * swing ** 2, reach, 0.085 * swing - 0.044);
                const hand = point(
                    -0.128 + 0.065 * swing ** 2 + 0.028 * swing,
                    reach,
                    0.21 * swing + 0.046,
                );
                limb(shoulder, elbow, 0.146, coat);
                limb(elbow, hand, 0.114, coat);
                place(mesh, hand, 0.052, 0.071, 0.049, skin, a);
            }
            if (dress) {
                // Tilt from the waist so only the hem travels with the knees.
                const centre = (front + back) / 2;
                const tilt = Math.atan2(centre, 0.36);
                place(
                    clothesMesh,
                    point(-0.144, 0, centre * 0.5),
                    0.355 + front - back,
                    Math.hypot(0.38, centre),
                    width + 0.18,
                    coat,
                    a,
                    null,
                    tilt,
                );
            }
        });
        shadows.instanceMatrix.needsUpdate = true;
        for (const batch of [mesh, clothesMesh]) {
            batch.instanceMatrix.needsUpdate = true;
            if (batch.instanceColor && !batch.instanceColor.version)
                batch.instanceColor.needsUpdate = true;
        }
    }
    return (time, view, warm) => {
        if (view) update(time);
        mesh.visible = warm || Boolean(view && bounds.some((b) => view.intersectsSphere(b)));
        return mesh.visible;
    };
}
