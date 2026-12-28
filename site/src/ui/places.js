/** @import { StringKey } from './strings.js' */

/**
 * An information sign and its story. `x`, `z` is the post; `front` points from
 * it to the reader, so the landmark stands behind the board. `source` backs
 * the dates and names in the note and opens from its card. `label` is the side
 * of the marker on the full map where the name has room.
 * @typedef {{name: StringKey, note: StringKey, x: number, z: number, front: [number, number], label: 'left' | 'above' | 'below', source: string}} Place
 */

/** How far away a sign can be read, in metres. */
export const READING_DISTANCE = 7;

/** @type {Place[]} */
export const places = [
    {
        name: 'cityHall',
        note: 'hallNote',
        // To the right of the wedding band (finds/wedding.js).
        x: -25.97,
        z: -24.12,
        front: [-0.59, -0.81],
        label: 'left',
        source: 'https://visitsubotica.rs/en/turisticka-ponuda//art-nouveau-architecture/city-hall-gradska-kuca/',
    },
    {
        name: 'blueFountain',
        note: 'blueNote',
        x: -30.8,
        z: -52.5,
        front: [0.85, 0.53],
        label: 'left',
        source: 'https://suzivo.com/suzivo-arhiva/bese-jednom-jedna-zelena-fontana/',
    },
    {
        name: 'newFountain',
        note: 'newNote',
        x: 87,
        z: -14.5,
        front: [-0.9, -0.44],
        label: 'below',
        source: 'https://suzivo.com/suzivo-arhiva/bese-jednom-jedna-zelena-fontana/',
    },
    {
        name: 'theatre',
        note: 'theatreNote',
        x: 95.5,
        z: -43,
        front: [-1, 0],
        label: 'below',
        // Closing in 2007 and the reopening date:
        // https://www.021.rs/info/vojvodina/436852/video-otvorena-nova-zgrada-narodnog-pozorista-u-subotici-dve-decenije-od-zatvaranja
        source: 'https://www.gradnja.rs/obnova-narodnog-pozorista-u-subotici/',
    },
    {
        name: 'library',
        note: 'libraryNote',
        x: 131.9,
        z: 23.3,
        front: [-0.63, -0.78],
        label: 'left',
        source: 'https://www.subotica.com/vesti/zdanje-nacionalne-kasine-dom-gradske-biblioteke-vec-sedam-decenija-id46040.html',
    },
    {
        name: 'monument',
        note: 'monumentNote',
        x: 68.75,
        z: -43.62,
        front: [-0.27, -0.96],
        label: 'above',
        source: 'https://www.subotica.com/vesti/zagonetka-crnog-coveka-id26053.html',
    },
];
