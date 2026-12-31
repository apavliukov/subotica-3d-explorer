// The New Year decorations of diodes that stand or hang around City Hall in
// winter. Nothing here is in the way of a visitor: the deer stand behind
// the rail of a closed lawn, and the rest hangs overhead. `main.js` loads this
// module apart from the main bundle and adds it before the light and the snow.
import { Mesh } from 'three';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';
import { glowGeometry, glowMaterial } from '../kit/glow.js';
import { createSeason } from './season.js';
import { standInWinter } from './seasonal-parts.js';
import { promenadeLamps } from './promenade.js';
import { streetLamps } from './street-lamps.js';
import { lawnDeer } from './winter-deer.js';
import { hangingYear, lampSnowflake, lampStars } from './winter-tubes.js';

/** @import { GlowPart } from '../kit/glow.js' */

const facadeLamps = /** @type {[number, number, number][]} */ (
    streetLamps.find(({ name }) => name === 'Facade lamps')?.places ?? []
);

/**
 * Lamps with stars: ground point, angle of the arc and height of the lantern.
 * Frames D05, D19, D55 and D72 show stars near these places, and D63 a lamp
 * without them. Which lamp has them is partly a guess.
 * @type {[x: number, z: number, angle: number, foot: number][]}
 */
export const starLamps = [
    // Republic Square and the edge of the western garden.
    [-72, -92, 0.6, 3.05],
    [-78, -55, 0.9, 3.05],
    [...promenadeLamps[0], -0.29, 3.05],
    // Liberty Square, east of City Hall.
    [58.1, -22.2, -0.78, 3.05],
    [82, -22, -0.78, 3.22],
    // The street north of the kiosks.
    [55, -118, 0, 3.05],
];

/** @param {string} name @param {GlowPart[]} parts */
function glowing(name, parts) {
    const mesh = new Mesh(glowGeometry(parts), glowMaterial);
    mesh.name = name;
    return mesh;
}

/**
 * @param {import('three').Scene} scene
 * @param {import('./season.js').SeasonState} [season]
 */
export function addWinterLights(scene, season = createSeason()) {
    const deer = lawnDeer();
    // Snow settles on the plates below the hooves, not on the wire.
    const plates = new Mesh(detailGeometry(deer.bases), detailMaterial);
    plates.name = 'Wire deer plates';
    const parts = [
        glowing('Wire deer', deer.glow),
        plates,
        glowing('Lamp snowflakes', facadeLamps.flatMap(lampSnowflake)),
        glowing('Lamp stars', starLamps.flatMap(lampStars)),
        glowing('Hanging year', hangingYear()),
    ];
    // The same flags that world.js gives everything it builds.
    for (const part of parts) part.castShadow = part.receiveShadow = true;
    standInWinter(scene, season, parts);
}
