import {
    Color,
    DoubleSide,
    IcosahedronGeometry,
    InstancedMesh,
    Matrix4,
    Mesh,
    MeshLambertMaterial,
    Object3D,
    PlaneGeometry,
    Sphere,
    Texture,
    SRGBColorSpace,
    Vector3,
} from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';

import { createSeason } from './season.js';
import { cityFlag, provincialFlag, traditionalFlag } from './entrance-flags.js';
import { bareTreeParts } from './street-furniture.js';

// Add a few trees on fenced lawns to frame the landing. These placements
// and the flag bracket are artistic estimates for the preview only.
const garden = [
    [-19, -50],
    [-14, -57],
    [-40, -36],
    [-48, -32],
    [-22, -61],
    [-59, -49],
];

// Takes seasonal meshes out of the scene and off the GPU. Their materials stay:
// other details share them.
function remove(scene, ...meshes) {
    for (const mesh of meshes) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.dispose();
    }
}

function bareTrees(scene) {
    const trunks = new InstancedMesh(
        detailGeometry(bareTreeParts()),
        detailMaterial,
        garden.length,
    );
    trunks.name = 'Bare garden trees';
    const pose = new Matrix4();
    for (const [i, [x, z]] of garden.entries())
        trunks.setMatrixAt(i, pose.makeRotationY(i * 2.4).setPosition(x, -0.07, z));
    trunks.receiveShadow = trunks.castShadow = true;
    scene.add(trunks);
    return () => remove(scene, trunks);
}

function autumnTrees(scene) {
    const roots = garden.map(([x, z]) => ({ p: new Vector3(x, 0, z), size: 1 }));
    const matrix = new Matrix4();
    scene.traverse((o) => {
        if (o.name !== 'Square trees') return;
        for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, matrix);
            // Follow the trunk at mid-crown height, including its lean.
            const size = new Vector3().setFromMatrixColumn(matrix, 1).length();
            const p = new Vector3(0, 5.4, 0).applyMatrix4(matrix);
            p.y -= 5.4 * size;
            roots.push({ p, size });
        }
    });
    const stem = detailGeometry([
        [taperedRod([0, 0, 0], [0.12, 3.6, 0], 0.2, 0.115), 0x553e32],
        [taperedRod([0.08, 2.25, 0], [-1.2, 4.48, 0.4], 0.103, 0.035), 0x624735],
        [taperedRod([0.12, 2.9, 0], [1.3, 4.8, -0.4], 0.09, 0.034), 0x624735],
    ]);
    const trunks = new InstancedMesh(stem, detailMaterial, garden.length);
    for (const [i, [x, z]] of garden.entries())
        trunks.setMatrixAt(i, matrix.makeTranslation(x, 0, z));
    trunks.name = 'Autumn garden trunks';
    trunks.receiveShadow = trunks.castShadow = true;
    scene.add(trunks);
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const clusters = [];
    for (let i = 0; i < 13; i++) {
        const a = i * 2.4;
        const r = i < 8 ? 1.4 : i === 12 ? 0 : 0.88;
        const y = i < 8 ? 4.6 + 0.39 * Math.sin(i * 3.3) : i === 12 ? 6.6 : 5.8;
        const shape = new IcosahedronGeometry(1, 0)
            .rotateY(a)
            .scale(1.27, 1.15 + 0.22 * Math.sin(i), 1.19);
        clusters.push([
            shape.translate(r * Math.cos(a), y, r * Math.sin(a)),
            i < 8 ? 0xbac397 : 0xffefbe,
        ]);
    }
    // Smaller irregular sprays break the silhouette and catch the low sun.
    for (let i = 0; i < 48; i++) {
        const a = i * 2.4;
        const y = 4.1 + (i % 7) * 0.48;
        const r = (2.12 + 0.25 * Math.cos(i * 7)) * (1 - 0.43 * ((y - 4.65) / 2.45) ** 2);
        const size = 0.45 + 0.22 * Math.sin(i * 13.3);
        const shape = new IcosahedronGeometry(size, 0).rotateY(a).scale(1.18, 1, 0.93);
        clusters.push([
            shape.translate(r * Math.cos(a), y, r * Math.sin(a)),
            [0xffe29c, 0xfaffd8, 0xb1c185, 0xd5d08a][i % 4],
        ]);
    }
    const crowns = new InstancedMesh(detailGeometry(clusters), detailMaterial, roots.length);
    crowns.name = 'Autumn crowns';
    crowns.receiveShadow = true;
    // Like the branches, use the resting silhouette for the cached sun shadow.
    crowns.castShadow = true;
    const palette = [0xd99435, 0x829644, 0x9caa4a, 0xb96730, 0x819544, 0xd5ad43, 0x778f45];
    const part = new Object3D();
    const canopies = roots.map(({ p, size }, i) => {
        const scale = size * (0.92 + 0.1 * Math.sin(i * 1.78));
        crowns.setColorAt(i, new Color(palette[i % palette.length]));
        return { p, scale, bounds: new Sphere(p.clone().setY(p.y + 5.4 * scale), 3.4 * size) };
    });
    scene.add(crowns);
    const sway = (time, view, eye) => {
        const nearby = [];
        for (const [i, { p, scale, bounds }] of canopies.entries()) {
            const active =
                eye && p.distanceToSquared(eye) < 32 ** 2 && view?.intersectsSphere(bounds);
            if (active) nearby.push(i);
            const sway = active
                ? (0.014 + 0.012 * Math.sin(time * 0.72)) *
                  Math.sin(time * 1.9 + p.x * 0.29 + p.z * 0.11)
                : 0;
            part.position.copy(p);
            part.scale.setScalar(scale);
            part.rotation.set(sway * 0.38, i * 2.4, sway, 'ZXY');
            part.updateMatrix();
            crowns.setMatrixAt(i, part.matrix);
        }
        crowns.instanceMatrix.needsUpdate = true;
        return nearby.map((i) => canopies[i].p);
    };
    // Photo mode can show a new season before the next animated frame.
    sway(0, null, null);
    return { sway, dispose: () => remove(scene, trunks, crowns) };
}

// Evening lights prepare materials once, even when the walk starts in winter.
export const leafMaterial = new MeshLambertMaterial({ side: DoubleSide });
leafMaterial.userData.snowless = true;

export function leafMesh() {
    const leaves = new InstancedMesh(new PlaneGeometry(0.095, 0.155), leafMaterial, 32);
    leaves.name = 'Windblown leaves';
    leaves.frustumCulled = false;
    leaves.visible = false;

    for (let i = 0; i < leaves.count; i++)
        leaves.setColorAt(i, new Color([0xda7624, 0xe6b939, 0xad5526, 0xb4ab39][i % 4]));
    return leaves;
}

function fallingLeaves(scene) {
    const leaves = leafMesh();
    const part = new Object3D();
    scene.add(leaves);
    const drop = (t, roots, warm) => {
        leaves.count = 0;
        for (const root of roots) {
            const elapsed = (((t + Math.abs(root.x + 19) * 0.37) % 13) + 13) % 13;
            for (let i = 0; i < 8 && leaves.count < 32; i++) {
                const u = (elapsed - 0.9 - i * 0.19) / 3.8;
                if (u <= 0 || u >= 1) continue;
                const phase = i * 2.4 + u * 10;
                part.position.set(
                    root.x - 1.1 - 3.9 * u + 0.52 * Math.sin(phase),
                    4.35 * (1 - u) + 0.16 * Math.sin(u * 18) * Math.sin(Math.PI * u),
                    root.z + 1.6 * Math.cos(i) + 0.55 * Math.cos(phase),
                );
                part.rotation.set(phase * 0.7, phase * 0.83, phase);
                part.scale.setScalar(Math.min(1, u * 12, (1 - u) * 12));
                part.updateMatrix();
                leaves.setMatrixAt(leaves.count++, part.matrix);
            }
        }
        if (warm && !leaves.count) {
            leaves.setMatrixAt(0, new Matrix4().makeScale(0, 0, 0));
            leaves.count = 1;
        }
        leaves.instanceMatrix.needsUpdate = true;
        leaves.visible = leaves.count > 0;
    };
    return {
        drop,
        dispose() {
            // Keep the shared material and its compiled programs for the next autumn.
            remove(scene, leaves);
        },
    };
}

function entranceFlags(scene, stateFlag, cityArms) {
    // Frames 005 and 006, left to right as seen from the square.
    const centre = new Vector3(-18.505, 4.95, -24.06);
    const left = new Vector3(17.79, 0, -12.98).normalize();
    const length = 2.55;
    const poleGeometry = detailGeometry([
        [taperedRod([0, 0, 0], [0, length, 0], 0.024, 0.014), 0x493e35],
        [taperedRod([0, length, 0], [0, length + 0.11, 0], 0.041, 0.001), 0xd6b059],
    ]);
    const map = stateFlag ? new Texture(stateFlag) : null;
    if (map) {
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = 4;
        map.needsUpdate = true;
    }
    const flags = [
        { name: 'City Hall tricolour', map },
        { name: 'Vojvodina flag', map: provincialFlag() },
        { name: 'Traditional Vojvodina flag', map: traditionalFlag() },
        { name: 'Subotica flag', map: cityFlag(cityArms) },
    ];
    const waves = flags.map(({ name, map }, i) => {
        const pole = new Mesh(poleGeometry, detailMaterial);
        pole.name = name + ' pole';
        pole.position.copy(centre).addScaledVector(left, (1.5 - i) * 1.28);
        pole.rotation.set(0, Math.atan2(left.x, left.z), -Math.PI * 0.17, 'YXZ');
        const width = 1.56;
        const cloth = new PlaneGeometry(width, 1.04, 16, 8).translate(width / 2, -0.52, 0);
        const flag = new Mesh(cloth, new MeshLambertMaterial({ side: DoubleSide, map }));
        flag.material.userData.snowless = true;
        flag.visible = Boolean(map) || typeof document === 'undefined';
        flag.name = name;
        flag.position.copy(pole.position);
        flag.quaternion.copy(pole.quaternion);
        flag.translateY(length - 0.04);
        // Turn the free edge towards the left, keeping the hoist on the pole.
        flag.rotateY(-0.87);
        flag.receiveShadow = true;
        scene.add(pole, flag);
        return clothWave(flag, width, i * 0.53);
    });
    return (time, view, eye) => {
        let active = false;
        for (const wave of waves) if (wave(time, view, eye)) active = true;
        return active;
    };
}

function clothWave(flag, width, phase) {
    const cloth = flag.geometry;
    const vertices = cloth.attributes.position;
    const rest = vertices.array.slice();
    const bounds = new Sphere(flag.position, 2.6);
    return (time, view, eye) => {
        const active =
            eye && bounds.center.distanceToSquared(eye) < 65 ** 2 && view?.intersectsSphere(bounds);
        if (active) {
            for (let i = 0; i < vertices.count; i++) {
                const u = rest[i * 3] / width,
                    y = rest[i * 3 + 1];
                const wave = 7 * u - 3.8 * time + y * 0.62 + phase;
                vertices.setXYZ(
                    i,
                    (width - 0.05) * u,
                    y + u * (0.07 * Math.sin(wave) - 0.27 * u),
                    u * (0.21 * Math.sin(wave) + 0.055 * Math.sin(wave * 2.3)),
                );
            }
            vertices.needsUpdate = true;
            cloth.computeVertexNormals();
        }
        return active;
    };
}

export function squareBreeze(
    scene,
    season = createSeason(),
    stateFlag = /** @type {HTMLImageElement | undefined} */ (undefined),
    cityArms = /** @type {HTMLImageElement | undefined} */ (undefined),
) {
    const wave = entranceFlags(scene, stateFlag, cityArms);
    /** Moves the foliage and tells whether any of it is near. */
    let foliage = (_time, _view, _eye, _warm) => false;
    season.subscribe((name) => {
        if (name !== 'autumn') return bareTrees(scene);
        const trees = autumnTrees(scene);
        const leaves = fallingLeaves(scene);
        foliage = (time, view, eye, warm) => {
            const nearby = trees.sway(time, view, eye);
            leaves.drop(time, nearby, warm);
            return nearby.length > 0;
        };
        return () => {
            foliage = () => false;
            trees.dispose();
            leaves.dispose();
        };
    });
    return (time, view, eye, warm) => {
        const rustling = foliage(time, view, eye, warm);
        return wave(time, view, eye) || rustling;
    };
}
