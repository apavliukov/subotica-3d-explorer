import {
    InstancedMesh,
    PlaneGeometry,
    MeshLambertMaterial,
    DoubleSide,
    Object3D,
} from "three";
import { count, leaf, duration } from "./leaves.mjs";

export function install(scene, clock) {
    const batch = new InstancedMesh(
        new PlaneGeometry(0.11, 0.11),
        new MeshLambertMaterial({ color: 0xb47a22, side: DoubleSide }),
        count,
    );
    batch.visible = false;
    batch.frustumCulled = false;
    scene.add(batch);
    const pose = new Object3D();
    pose.rotation.z = Math.PI / 4;
    let stop;
    function place(t) {
        batch.count = 0;
        for (let i = 0; i < count; i++) {
            const p = leaf(i, t);
            if (!p?.scale) continue;
            pose.position.set(p.x, p.y, p.z);
            pose.scale.setScalar(p.scale);
            pose.updateMatrix();
            batch.setMatrixAt(batch.count++, pose.matrix);
        }
        batch.instanceMatrix.needsUpdate = true;
        batch.visible = batch.count > 0;
    }
    return {
        place,
        start() {
            window.age = 0;
            stop = clock.add({
                update(_, dt) {
                    window.age += dt;
                    place(window.age);
                    if (window.age >= duration) stop();
                },
            });
        },
        cancel() {
            stop?.();
            batch.visible = false;
        },
    };
}
