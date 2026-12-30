import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, InstancedMesh, Mesh, ShaderLib } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { cityHallLight, eveningLights, lampPool } from '../../src/environment/evening-lights.js';
import { createLibrarySculptures } from '../../src/buildings/library-sculptures.js';
import { masonry } from '../../src/kit/materials.js';
import { stubCanvas } from '../../scripts/canvas-stub.mjs';
import { createWorld } from '../../src/world.js';
import { must } from '../must.js';

stubCanvas();
const scene = createWorld(data);
const setLight = eveningLights(scene);
const meshes = [];
scene.traverse((object) => object instanceof Mesh && meshes.push(object));
const named = (name) => must(meshes.find((mesh) => mesh.name === name));
const TOWER = 'relation/21304031';
const hex = (shade) => new Color(shade).getHex();

/** Vertices of `mesh` painted `shade`, as [height, red light, flood]. */
function painted(mesh, shade) {
    const { position, color, nightLight } = mesh.geometry.attributes;
    const paint = new Color();
    const found = [];
    for (let i = 0; i < position.count; i++) {
        if (paint.fromBufferAttribute(color, i).getHex() !== hex(shade)) continue;
        found.push([position.getY(i), nightLight.getX(i), nightLight.getW(i)]);
    }
    return found;
}

test('every upper window of City Hall is lit nearly alike', () => {
    const panes = painted(named('City Hall facades'), masonry.glass).filter(([y]) => y > 4.5);
    assert.ok(panes.length > 1000);
    const levels = panes.map(([, red]) => red);
    assert.ok(Math.min(...levels) > 0.75 * Math.max(...levels));
});

test('brick stays dark while stone, gables, dials and the cross are lit', () => {
    const tower = named(TOWER);
    assert.ok(painted(tower, masonry.civicWall).every(([, red, flood]) => !red && !flood));
    assert.ok(painted(tower, masonry.shadow).some(([y, red]) => y > 75 && red > 0));
    assert.ok(painted(tower, masonry.archStone).some(([y, red]) => y > 50 && red > 0));
    const trim = painted(tower, masonry.trim).filter(([y]) => y > 21 && y < 32);
    assert.ok(trim.length && trim.every(([, , flood]) => flood > 0));
    const gable = (y) =>
        cityHallLight('City Hall roof', hex(masonry.civicWall), y, 13.2, -18.5, -24.06)[3];
    assert.ok(gable(13.2) > gable(18) && gable(18) > gable(23));
    const slope = cityHallLight('City Hall roof', hex(masonry.civicWall), 20, 20, 20, 10);
    assert.deepEqual(slope, [0, 0, 0, 0]);
});

test('the sculptures that arrive after the start carry everything their material reads', async () => {
    const { geometry, material } = await createLibrarySculptures();
    const facade = named('City Library facade');
    assert.equal(material, facade.material);
    assert.deepEqual(
        Object.keys(geometry.attributes).sort(),
        Object.keys(facade.geometry.attributes).sort(),
    );
    assert.ok(geometry.getAttribute('nightLight').array.every((level) => level === 0));
});

test('other buildings light some of their rooms', () => {
    const context = meshes.filter((mesh) => !mesh.name && mesh.geometry.hasAttribute('nightLight'));
    const panes = context.flatMap((mesh) => painted(mesh, masonry.glass));
    const byWindow = context.flatMap(({ geometry: { attributes } }) => {
        const { position, nightLight } = attributes;
        return Array.from({ length: position.count / 3 }, (_, i) => ({
            low: Math.min(...[0, 1, 2].map((j) => position.getY(3 * i + j))),
            lit: nightLight.getX(3 * i) > 0,
        }));
    });
    assert.ok(!byWindow.some(({ low, lit }) => lit && low < 3.5), 'closed ground floors');
    const share = panes.filter(([, red]) => red > 0).length / panes.length;
    assert.ok(share > 0.1 && share < 0.4, `${share}`);
});

test('lanterns pool on the ground and fade out', () => {
    assert.ok(lampPool(0) === 1 && lampPool(3) > 0.4 && lampPool(8) < 0.2);
    assert.equal(lampPool(19), 0);
});

test('daylight keeps the plain shaders and the evening adds light', () => {
    const lamps = named('Square lamps');
    assert.ok(lamps instanceof InstancedMesh);
    assert.notEqual(lamps.material, named('Square benches').material);
    const compile = (material) => {
        /** @type {any} */
        const shader = { ...ShaderLib.lambert, uniforms: {} };
        material.onBeforeCompile(shader, /** @type {any} */ (null));
        return shader;
    };
    const { material } = lamps;
    const day = material.customProgramCacheKey();
    assert.equal(compile(material).fragmentShader, ShaderLib.lambert.fragmentShader);
    setLight('night');
    assert.notEqual(material.customProgramCacheKey(), day);
    const lit = compile(material);
    assert.match(lit.fragmentShader, /texture2D\(streetLight/);
    assert.match(lit.vertexShader, /attribute vec4 nightLight/);
    assert.ok(lit.uniforms.streetLight.value.image.data.some((value) => value > 100));
    const version = material.version;
    setLight('dusk');
    assert.equal(material.version, version, 'dusk and night share programs');
    setLight('noon');
    assert.equal(material.customProgramCacheKey(), day);
});
