import {
    BoxGeometry,
    InstancedMesh,
    MeshStandardMaterial,
    Object3D,
    Color,
    Sphere,
    Vector3,
} from "three";
import { centres, pose, radius } from "./paths.mjs";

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

export function walkers(scene, clock) {
    const mesh = new InstancedMesh(
        new BoxGeometry(),
        new MeshStandardMaterial(),
        centres.length * 11,
    );
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    const bounds = centres.map(
        ([x, z]) => new Sphere(new Vector3(x, 0.9, z), radius + 1.2),
    );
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
        centres.forEach((_, i) => {
            const { x, z, bearing: a } = pose(i, t);
            const forward = new Vector3(Math.cos(a), 0, Math.sin(a));
            const across = new Vector3(-forward.z, 0, forward.x);
            const phase = 2 * Math.PI * (t + i * 0.23);
            const y = 0.892 - 0.018 * Math.cos(2 * phase);
            const coat = [0xa24832, 0x33597b, 0x34816b, 0xc99345][i % 4];
            const point = (h, s = 0, f = 0) =>
                new Vector3(x, y + h, z)
                    .addScaledVector(across, s)
                    .addScaledVector(forward, f);
            box(point(0.235), 0.24, 0.59, 0.38, coat, a);
            box(point(0.667, 0, 0.02), 0.205, 0.25, 0.19, 0xc98e69, a);
            box(point(0.77), 0.23, 0.092, 0.205, 0x422c28, a);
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
                const hip = point(0, side * 0.095);
                const axis = ankle.clone().sub(hip);
                const bend = Math.sqrt(
                    Math.max(0, 0.45 ** 2 - axis.lengthSq() / 4),
                );
                axis.normalize();
                const knee = hip
                    .clone()
                    .lerp(ankle, 0.5)
                    .addScaledVector(
                        forward
                            .clone()
                            .addScaledVector(axis, -forward.dot(axis))
                            .normalize(),
                        bend,
                    );
                limb(hip, knee, 0.145, 0x344052);
                limb(knee, ankle, 0.115, 0x283345);
                const swing = side * 0.26 * Math.cos(phase - 0.18);
                limb(
                    point(0.455, side * 0.24),
                    point(-0.16 + swing * swing, side * 0.24, swing),
                    0.105,
                    coat,
                );
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (!mesh.instanceColor.version) mesh.instanceColor.needsUpdate = true;
    }
    let stop;
    return (view, active) => {
        mesh.visible = active && bounds.some((b) => view.intersectsSphere(b));
        if (mesh.visible && !stop) {
            update(clock.elapsed.value);
            stop = clock.add({ update });
        } else if (!mesh.visible && stop) {
            stop();
            stop = null;
        }
    };
}
