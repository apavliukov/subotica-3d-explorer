import assert from 'node:assert/strict';
import test from 'node:test';
import { BufferGeometry, Color, DataUtils, Float32BufferAttribute, Scene, Vector3 } from 'three';
import { addDaylight } from '../src/daylight.js';
import { applyFinishes, facadeMaterial, masonry } from '../src/materials.js';

test('the sun covers the study square and tower with one cached shadow pass', () => {
  const scene = new Scene();
  addDaylight(scene);
  scene.updateMatrixWorld();
  const sun = scene.children.find(light => light.isDirectionalLight);
  assert.ok(sun.castShadow && sun.shadow.needsUpdate && !sun.shadow.autoUpdate);
  sun.shadow.updateMatrices(sun);
  for (const x of [-150, 150]) {
    for (const z of [-150, 150]) {
      assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(x, 0, z)));
    }
  }
  assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(0, 76, -23)));
  assert.equal(scene.background, scene.environment);
  assert.ok(scene.environment.image.data.some(value => DataUtils.fromHalfFloat(value) > 1));
});

test('batched finishes distinguish glass, metal and tile without changing roof UVs', () => {
  const geometry = new BufferGeometry();
  const colors = ['#ffffff', masonry.glass, masonry.copper, masonry.archStone, masonry.civicWall];
  geometry.setAttribute('color', new Float32BufferAttribute(colors.flatMap(c => new Color(c).toArray()), 3));
  geometry.userData.surfaceVertices = 1;
  const uv = new Float32BufferAttribute(new Float32Array(colors.length * 2), 2);
  geometry.setAttribute('uv', uv);
  geometry.setAttribute('position', new Float32BufferAttribute(colors.flatMap(() => [1.28, 0.64, 0]), 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(colors.flatMap(() => [0, 0, 1]), 3));
  applyFinishes(geometry);
  const grain = geometry.getAttribute('uv' + facadeMaterial.normalMap.channel);
  assert.deepEqual([...grain.array], [0, 0, 0, 0, 0, 0, 1, 0.5, 2, 1]);
  assert.equal(geometry.getAttribute('uv'), uv);
  const map = facadeMaterial.roughnessMap;
  const coords = geometry.getAttribute('uv' + map.channel);
  const [tile, glass, copper, stone, plaster] = colors.map((_, i) => {
    const offset = Math.floor(coords.getX(i) * map.image.width) * 4;
    return { roughness: map.image.data[offset + 1], metalness: map.image.data[offset + 2] };
  });
  assert.ok(glass.roughness < tile.roughness && tile.roughness < stone.roughness);
  assert.ok(stone.roughness < plaster.roughness);
  assert.ok(copper.metalness > glass.metalness);
});
