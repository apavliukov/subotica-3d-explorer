import { BoxGeometry, Mesh, MeshStandardMaterial } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { pose } from "./path.mjs";

// A coasting silhouette. Local +X points forward.
export function rider(scene) {
    const parts = [];
    function bar(x, y, u, v, w, z = 0) {
        const part = new BoxGeometry(Math.hypot(u - x, v - y), w, w);
        part.rotateZ(Math.atan2(v - y, u - x));
        part.translate((x + u) / 2, (y + v) / 2, z);
        parts.push(part);
    }
    for (const x of [-0.55, 0.55]) {
        const n = 40,
            r = 0.32,
            half = r * Math.tan(Math.PI / n);
        for (let i = 0; i < n; i++) {
            const a = (i * 2 * Math.PI) / n;
            const dx = half * Math.cos(a),
                dy = half * Math.sin(a);
            const cx = x - r * Math.sin(a),
                cy = 0.34 + r * Math.cos(a);
            bar(cx - dx, cy - dy, cx + dx, cy + dy, 0.04);
        }
        bar(x - 0.04, 0.34, x + 0.04, 0.34, 0.07);
    }
    for (const [x, y, u, v] of [
        [-0.55, 0.34, -0.2, 0.82],
        [-0.55, 0.34, 0, 0.32],
        [0, 0.32, -0.24, 0.95],
        [0, 0.32, 0.4, 0.84],
        [-0.2, 0.82, 0.4, 0.84],
        [0.55, 0.34, 0.34, 1.07],
        [-0.32, 0.95, -0.13, 0.95],
    ])
        bar(x, y, u, v, 0.045);
    bar(-0.19, 0.97, 0.04, 1.49, 0.25);
    bar(0.08, 1.53, 0.08, 1.68, 0.21);
    for (const s of [-1, 1]) {
        bar(-0.17, 0.98, 0.16, 0.65, 0.11, s * 0.105);
        bar(0.16, 0.65, s * 0.16, 0.35, 0.09, s * 0.105);
        bar(0.04, 1.43, 0.34, 1.07, 0.085, s * 0.125);
    }
    const mesh = new Mesh(
        mergeGeometries(parts),
        new MeshStandardMaterial({ color: 0x284460 }),
    );
    scene.add(mesh);
    return (t) => {
        const { x, z, bearing } = pose(t);
        mesh.position.set(x, 0, z);
        mesh.rotation.y = -bearing;
        mesh.visible = true;
    };
}
