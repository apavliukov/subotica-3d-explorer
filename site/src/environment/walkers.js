import {
    BoxGeometry,
    CircleGeometry,
    Float32BufferAttribute,
    MeshBasicMaterial,
    InstancedMesh,
    MeshStandardMaterial,
    Object3D,
    Color,
    Sphere,
    Vector3,
} from 'three';
import { gait, population, pose } from './square-paths.js';

// Coat, scarf, hair, trousers, complexion, hip height, shoulder width.
const clothes = [
    [0xc14e35, 0xf7be65, 0x382628, 0x344052, 0xc98e69, 0.892, 0.38],
    [0x32577c, 0xf0ddbb, 0x965637, 0x25283d, 0xd89f79, 0.854, 0.36],
    [0x287766, 0x273048, 0x352f32, 0x3e4454, 0xb77450, 0.91, 0.42],
    [0xe5a535, 0x8c3935, 0x66554a, 0x324062, 0xe6b18a, 0.87, 0.36],
    [0x793854, 0xf2c581, 0x3e2619, 0x372f3a, 0xad7658, 0.84, 0.35],
    [0x505f72, 0xbd6845, 0xc3b9a4, 0x463830, 0xe3a981, 0.9, 0.43],
    [0x957354, 0x303c49, 0x211d20, 0x223345, 0xbd825e, 0.93, 0.44],
    [0x4393a4, 0xf3dbba, 0x63361d, 0x353550, 0xd69e78, 0.86, 0.37],
    [0x9d4032, 0x343348, 0xc4915c, 0x423231, 0xe9ae90, 0.89, 0.39],
    [0xe2c4a4, 0x27647a, 0x452815, 0x344263, 0xae7755, 0.85, 0.34],
    [0x435889, 0xf3b03e, 0x2a201e, 0x313a40, 0xa36d4b, 0.94, 0.42],
    [0x586b39, 0xdab587, 0x753c28, 0x493a38, 0xdeaa87, 0.88, 0.38],
];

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
        lift: 0.115 * Math.sin(Math.PI * swing) ** 2,
    };
}

// A soft ellipse under each shoe. The footprint shrinks continuously
// through toe-off and disappears at the top of the swing.
function shoeShadows() {
    const disc = new CircleGeometry(1, 16).rotateX(-Math.PI / 2);
    const colors = new Float32Array(disc.attributes.position.count * 4);
    colors[3] = 0.52;
    disc.setAttribute('color', new Float32BufferAttribute(colors, 4));
    const material = new MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
    });
    const shadows = new InstancedMesh(disc, material, population * 2);
    shadows.name = 'Pedestrian contact shadows';
    shadows.frustumCulled = false;
    return shadows;
}

export function walkers(scene) {
    const mesh = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), population * 16);
    mesh.frustumCulled = false;
    mesh.name = 'Liberty Square pedestrians';
    mesh.receiveShadow = true;
    const shadows = shoeShadows();
    mesh.add(shadows);
    scene.add(mesh);
    const bounds = Array.from({ length: population }, () => new Sphere(new Vector3(), 1.1));
    const part = new Object3D();
    const up = new Vector3(0, 1, 0);
    const color = new Color();
    let n;
    function box(p, w, h, d, paint, angle = 0, axis = null) {
        part.position.copy(p);
        part.scale.set(w, h, d);
        if (axis) part.quaternion.setFromUnitVectors(up, axis);
        else part.rotation.set(0, -angle, 0);
        part.updateMatrix();
        mesh.setMatrixAt(n, part.matrix);
        if (!mesh.instanceColor || !mesh.instanceColor.version)
            mesh.setColorAt(n, color.setHex(paint));
        n++;
    }
    function limb(a, b, width, paint) {
        const axis = b.clone().sub(a);
        box(
            a.clone().lerp(b, 0.5),
            width,
            axis.length() + 0.025,
            width,
            paint,
            0,
            axis.normalize(),
        );
    }
    function update(t) {
        n = 0;
        bounds.forEach((bound, i) => {
            const { time, cadence, offset } = gait(i, t);
            const { x, z, bearing: a } = pose(i, time);
            bound.center.set(x, 0.9, z);
            const forward = new Vector3(Math.cos(a), 0, Math.sin(a));
            const across = new Vector3(-forward.z, 0, forward.x);
            const phase = 2 * Math.PI * (time * cadence + offset);
            const [coat, scarf, hair, pants, skin, height, width] = clothes[i];
            const y = height - 0.018 * Math.cos(2 * phase);

            const point = (h, s = 0, f = 0) =>
                new Vector3(x, y + h, z).addScaledVector(across, s).addScaledVector(forward, f);
            box(point(0.235), 0.24, 0.59, width, coat, a);
            box(point(0.667, 0, 0.02), 0.205, 0.25, 0.19, skin, a);

            box(point(0.77), 0.23, 0.092, 0.205, hair, a);
            box(point(0.676, 0, -0.082), 0.075, i % 3 === 1 ? 0.32 : 0.14, 0.208, hair, a);
            box(point(0.528), 0.265, 0.083, 0.33, scarf, a);
            box(point(-0.06), 0.265, i % 3 === 1 ? 0.38 : 0.16, width + 0.01, coat, a);
            for (const side of [-1, 1]) {
                const f = foot(i, time, side);
                const ankle = new Vector3(f.x, 0.085 + f.lift, f.z);
                box(
                    new Vector3(
                        f.x + 0.045 * Math.cos(f.bearing),
                        0.048 + f.lift,
                        f.z + 0.045 * Math.sin(f.bearing),
                    ),
                    0.255,
                    0.09,
                    0.123,
                    0x302c2c,
                    f.bearing,
                );
                const contact = 1 - f.lift / 0.115;
                part.position.y = 0.004;
                part.scale.set(0.34 * contact, 1, 0.235 * contact);
                part.updateMatrix();
                shadows.setMatrixAt(2 * i + (side > 0 ? 1 : 0), part.matrix);
                const hip = point(0, side * 0.095);
                const axis = ankle.clone().sub(hip);
                const bend = Math.sqrt(Math.max(0, (height * 0.505) ** 2 - axis.lengthSq() / 4));
                axis.normalize();
                const knee = hip
                    .clone()
                    .lerp(ankle, 0.5)
                    .addScaledVector(
                        forward.clone().addScaledVector(axis, -forward.dot(axis)).normalize(),
                        bend,
                    );
                limb(hip, knee, 0.145, pants);
                limb(knee, ankle, 0.115, pants);
                const swing = side * 0.23 * Math.cos(phase - 0.18);
                box(
                    point(-0.19 + swing * swing, side * (width / 2 + 0.048), swing),
                    0.088,
                    0.125,
                    0.09,
                    skin,
                    a,
                );
                limb(
                    point(0.455, side * (width / 2 + 0.048)),
                    point(-0.16 + swing * swing, side * (width / 2 + 0.048), swing),
                    0.105,
                    coat,
                );
            }
        });
        shadows.instanceMatrix.needsUpdate = true;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor && !mesh.instanceColor.version)
            mesh.instanceColor.needsUpdate = true;
    }
    return (time, view, warm) => {
        if (view) update(time);
        mesh.visible = warm || Boolean(view && bounds.some((b) => view.intersectsSphere(b)));
        return mesh.visible;
    };
}
