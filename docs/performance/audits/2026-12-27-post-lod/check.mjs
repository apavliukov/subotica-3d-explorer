import assert from 'node:assert/strict';
import { Group, Matrix4 } from 'three';
import scene from './public/scene.json' with { type: 'json' };
import { addStreetFurniture } from './src/environment/street-furniture.js';

const group = new Group();
addStreetFurniture(group, scene);
const batches = group.children.filter(mesh => mesh.name === 'Garden rail posts');
group.updatePosts?.({x: -29, z: -47});
console.error(batches.map(m => [m.count, (m.geometry.index ?? m.geometry.attributes.position).count / 3]));
const matrices = [];
for (const mesh of batches) {
    const matrix = new Matrix4();
    for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        matrices.push(matrix.toArray());
    }
}
assert.equal(matrices.length, 693);
console.error(batches.length, 'batches for', matrices.length, 'posts');
console.log(JSON.stringify(matrices.sort()));

if (group.updatePosts) {
    const reference = JSON.stringify(matrices);
    // Follow the same line in both directions, including both switching distances.
    for (let step = 0; step <= 400; step++) {
        const x = -90 + Math.abs(200 - step) * 0.5;
        const z = -55.83;
        group.updatePosts({ x, z });
        const actual = [];
        const matrix = new Matrix4();
        for (const mesh of batches) {
            assert.equal(mesh.visible, mesh.count > 0);
            for (let i = 0; i < mesh.count; i++) {
                mesh.getMatrixAt(i, matrix);
                const m = matrix.toArray();
                const distance = Math.hypot(m[12] - x, m[14] - z);
                if (mesh === batches[1]) {
                    assert.ok(distance >= 23.999);
                } else {
                    assert.ok(distance <= 28.001);
                }
                actual.push(m);
            }
        }
        assert.equal(JSON.stringify(actual.sort()), reference);
    }
    console.error('401 camera positions checked in both directions');
}
