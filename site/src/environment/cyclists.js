import { complexion, hairColour, outerwear } from './npc-colours.js';
import { contactShadows } from './contact-shadows.js';
import {
    BoxGeometry,
    Group,
    InstancedMesh,
    Matrix4,
    Mesh,
    Object3D,
    Sphere,
    SphereGeometry,
    TorusGeometry,
    Vector3,
} from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { headOvals } from './npc-head.js';
import { bicyclePose } from './square-paths.js';

const steel = 0x35404a;
const tyre = 0x211f26;
const radius = 0.34;
function wheelGeometry() {
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const parts = [
        [new TorusGeometry(0.319, 0.021, 6, 36), tyre],
        [new TorusGeometry(0.298, 0.008, 4, 36), 0xc2c6bc],
    ];
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 8;
        parts.push([new BoxGeometry(0.6, 0.007, 0.007).rotateZ(a), 0x847e74]);
    }
    parts.push([new BoxGeometry(0.048, 0.023, 0.024).translate(0.24, 0, 0), 0xffa321]);
    return detailGeometry(parts);
}

// The frame faces +X. Keep the hubs, fork and crank centre fixed to it.
function bicycle(scene, index, wheel) {
    const bike = new Group();
    bike.name = 'Square cyclist';
    const paint = index ? 0xd84c32 : 0x29868a;
    const jacket = outerwear(index ? 0x385988 : 0xe48a2e);
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const parts = [];
    function rod(a, b, width, color) {
        parts.push([taperedRod(a, b, width, width), color]);
    }
    const crank = [0, 0.33, 0];
    const saddle = [-0.2, 0.94, 0];
    const rear = [-0.55, radius, 0];
    const stem = [0.4, 0.84, 0];
    rod(rear, saddle, 0.022, paint);
    rod(rear, crank, 0.018, steel);
    rod(crank, saddle, 0.025, paint);
    rod(crank, stem, 0.028, paint);
    rod([-0.17, 0.81, 0], stem, 0.021, paint);
    rod([0.55, radius, 0], [0.34, 1.07, 0], 0.023, steel);
    rod([0.34, 1.07, -0.24], [0.34, 1.07, 0.24], 0.017, steel);
    parts.push(
        [new BoxGeometry(0.24, 0.055, 0.15).translate(-0.2, 0.94, 0), tyre],
        [taperedRod(saddle, [0.025, 1.47, 0], 0.18, 0.19, 10), jacket],
    );
    const skin = complexion(index ? 0x92573e : 0xe6b18a);
    rod([0.025, 1.43, 0], [0.09, 1.56, 0], 0.073, skin);
    const head = headOvals(skin, hairColour(index ? 0x302126 : 0x63361d), index ? 'bun' : 'short');
    head.push([-0.017, 0.121, 0, 0.174, 0.101, 0.153, index ? 0xf2e2b9 : steel]);
    for (const [x, y, z, rx, ry, rz, color] of head) {
        parts.push([
            new SphereGeometry(1, 10, 8).scale(rx, ry, rz).translate(0.09 + x, 1.598 + y, z),
            color,
        ]);
    }
    for (const side of [-1, 1]) {
        parts.push([new SphereGeometry(0.055, 8, 6).translate(0.34, 1.07, side * 0.2), skin]);
        const elbow = [0.12, 1.12, side * 0.225];
        rod([0, 1.43, side * 0.18], elbow, 0.061, jacket);
        rod(elbow, [0.34, 1.07, side * 0.2], 0.049, jacket);
    }
    bike.add(new Mesh(detailGeometry(parts), detailMaterial));
    const shadows = contactShadows('Tyre contact shadows', 2);
    bike.add(shadows);
    const wheels = [-0.55, 0.55].map((x, i) => {
        shadows.setMatrixAt(i, new Matrix4().makeScale(0.33, 1, 0.122).setPosition(x, 0.004, 0));
        const mesh = new Mesh(wheel, detailMaterial);
        mesh.position.set(x, radius, 0);
        bike.add(mesh);
        return mesh;
    });
    const legs = new InstancedMesh(
        detailGeometry([[new SphereGeometry(0.5, 8, 6), steel]]),
        detailMaterial,
        8,
    );
    legs.frustumCulled = false;
    bike.add(legs);
    scene.add(bike);
    const part = new Object3D();
    const bounds = new Sphere(new Vector3(), 1.35);
    function bar(n, x, y, u, v, z, width, depth = width) {
        part.position.set((x + u) / 2, (y + v) / 2, z);
        part.rotation.z = Math.atan2(v - y, u - x);
        part.scale.set(Math.hypot(u - x, v - y) + 0.065, width, depth);
        part.updateMatrix();
        legs.setMatrixAt(n, part.matrix);
    }
    return (t, view, warm) => {
        const { x, z, bearing, distance } = bicyclePose(index, t);
        bounds.center.set(x, 0.86, z);
        bike.visible = warm || Boolean(view?.intersectsSphere(bounds));
        if (!bike.visible) return false;
        bike.position.set(x, 0, z);
        bike.rotation.y = -bearing;
        for (const mesh of wheels) mesh.rotation.z = -distance / radius;
        for (const side of [-1, 1]) {
            const a = -distance / (radius * 2.45);
            const px = side * 0.166 * Math.cos(a),
                py = 0.33 + side * 0.166 * Math.sin(a);
            // Solve the two equal leg segments in the plane of the pedal.
            const dx = px + 0.16,
                dy = py + 0.078 - 0.99;
            const bend = Math.sqrt(Math.max(0, 0.46 ** 2 / (dx * dx + dy * dy) - 0.25));
            const kx = -0.2 + dx / 2 - dy * bend,
                ky = 0.99 + dy / 2 + dx * bend;
            const n = side > 0 ? 4 : 0;
            bar(n, 0, 0.33, px, py, side * 0.083, 0.029);
            bar(n + 1, px - 0.135, py + 0.045, px + 0.087, py + 0.045, side * 0.14, 0.082, 0.11);
            bar(n + 2, -0.2, 0.99, kx, ky, side * 0.135, 0.14);
            bar(n + 3, kx, ky, px - 0.04, py + 0.078, side * 0.135, 0.104);
        }
        legs.instanceMatrix.needsUpdate = true;
        return true;
    };
}

export function cyclists(scene) {
    const wheel = wheelGeometry();
    const first = bicycle(scene, 0, wheel);
    const second = bicycle(scene, 1, wheel);
    return (t, view, warm) => {
        const a = first(t, view, warm);
        const b = second(t, view, warm);
        return a || b;
    };
}
