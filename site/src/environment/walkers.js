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
import { pose } from './square-paths.js';

// A one-second cycle. Each shoe stays at its mid-stance transform for 0.56 s.
export function foot(i, time, side) {
    const phase = (((time + i * 0.23 + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
    const swing = Math.max(0, (phase - 0.56) / 0.44);
    const at = time - phase + 0.28 + swing * swing * (3 - 2 * swing);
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
    const shadows = new InstancedMesh(disc, material, 8);
    shadows.name = 'Pedestrian contact shadows';
    shadows.frustumCulled = false;
    return shadows;
}

export function walkers(scene) {
    const mesh = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), 4 * 16);
    mesh.frustumCulled = false;
    mesh.name = 'Liberty Square pedestrians';
    mesh.receiveShadow = true;
    const shadows = shoeShadows();
    mesh.add(shadows);
    scene.add(mesh);
    const bounds = Array.from({ length: 4 }, () => new Sphere(new Vector3(), 1.1));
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
            const { x, z, bearing: a } = pose(i, t);
            bound.center.set(x, 0.9, z);
            const forward = new Vector3(Math.cos(a), 0, Math.sin(a));
            const across = new Vector3(-forward.z, 0, forward.x);
            const phase = 2 * Math.PI * (t + i * 0.23);
            const y = [0.892, 0.854, 0.91, 0.87][i] - 0.018 * Math.cos(2 * phase);
            const coat = [0xc14e35, 0x32577c, 0x287766, 0xe5a535][i % 4];
            const point = (h, s = 0, f = 0) =>
                new Vector3(x, y + h, z).addScaledVector(across, s).addScaledVector(forward, f);
            box(point(0.235), 0.24, 0.59, 0.38, coat, a);
            box(point(0.667, 0, 0.02), 0.205, 0.25, 0.19, 0xc98e69, a);
            const hair = [0x382628, 0x965637, 0x352f32, 0x66554a][i];
            box(point(0.77), 0.23, 0.092, 0.205, hair, a);
            box(point(0.676, 0, -0.082), 0.075, i === 1 ? 0.32 : 0.14, 0.208, hair, a);
            box(point(0.528), 0.265, 0.083, 0.33, [0xf7be65, 0xf0ddbb, 0x273048, 0x8c3935][i], a);
            box(point(-0.06), 0.265, i === 1 ? 0.38 : 0.16, 0.39, coat, a);
            for (const side of [-1, 1]) {
                const f = foot(i, t, side);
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
                const bend = Math.sqrt(Math.max(0, 0.45 ** 2 - axis.lengthSq() / 4));
                axis.normalize();
                const knee = hip
                    .clone()
                    .lerp(ankle, 0.5)
                    .addScaledVector(
                        forward.clone().addScaledVector(axis, -forward.dot(axis)).normalize(),
                        bend,
                    );
                limb(hip, knee, 0.145, 0x344052);
                limb(knee, ankle, 0.115, 0x283345);
                const swing = side * 0.23 * Math.cos(phase - 0.18);
                box(
                    point(-0.19 + swing * swing, side * 0.24, swing),
                    0.088,
                    0.125,
                    0.09,
                    0xc98e69,
                    a,
                );
                limb(
                    point(0.455, side * 0.24),
                    point(-0.16 + swing * swing, side * 0.24, swing),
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
