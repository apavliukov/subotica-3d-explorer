import assert from 'node:assert/strict';
import { Group, Matrix4 } from 'three';
import scene from './public/scene.json' with { type: 'json' };
import { addStreetFurniture } from './src/environment/street-furniture.js';

const group = new Group();
addStreetFurniture(group, scene);
const batches = group.children.filter(mesh => mesh.name === 'Garden rail posts');
assert.equal(new Set(batches.map(mesh => mesh.geometry)).size, 1);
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
