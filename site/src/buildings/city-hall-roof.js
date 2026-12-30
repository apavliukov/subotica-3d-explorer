import {
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    Mesh,
    MeshStandardMaterial,
    SRGBColorSpace,
    Texture,
} from 'three';
import { arch, reliefGeometry } from '../kit/facade-relief.js';
import { detailMaterial } from '../kit/detail-mesh.js';
import { masonry } from '../kit/materials.js';

/** @import { SceneBuildingPart } from '../types' */

// Frame 002 shows a shield below the arch, without the crown and circular
// inscription of the welcome image. Each row gives local height, half-width
// and the matching scan line and half-width in the 240 px seal.
const shield = [
    [1.08, 0.67, 76, 42],
    [0.97, 0.81, 81, 48],
    [0.19, 0.79, 116, 44],
    [-0.38, 0.77, 140, 43],
    [-0.66, 0.69, 151, 39],
    [-0.87, 0.52, 160, 31],
    [-1.01, 0.31, 166, 19],
    [-1.08, 0.09, 169, 5],
];

function cityArms(image, start, finish) {
    const positions = [],
        uv = [],
        indices = [];
    for (const [y, half, row, span] of shield) {
        const i = positions.length / 3;
        for (const sign of [-1, 1]) {
            positions.push(sign * half, y, 0);
            uv.push((120 + sign * span) / 240, 1 - row / 240);
        }
        if (i) indices.push(i - 2, i, i + 1, i - 2, i + 1, i - 1);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const map = new Texture(image);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    const mesh = new Mesh(geometry, new MeshStandardMaterial({ map, roughness: 0.72 }));
    mesh.name = 'Subotica coat of arms';
    mesh.position.set((start[0] + finish[0]) / 2, 20.08, (start[2] + finish[2]) / 2);
    mesh.rotation.y = Math.atan2(start[2] - finish[2], finish[0] - start[0]);
    mesh.translateZ(0.24);
    return mesh;
}

// Ring indices follow the retained export of relation 21304032 v3.
/**
 * @param {SceneBuildingPart} part
 * @param {import('three').Material} [material]
 * @param {HTMLImageElement} [arms]
 */
export function createCityHallRoof(part, material = detailMaterial, arms = undefined) {
    const rings = part.geometry.coordinates;
    if (
        part.osm_version !== 3 ||
        part.height_m?.value !== 13.2 ||
        part.geometry.type !== 'Polygon' ||
        rings.length !== 5 ||
        [
            [-59.32, 8.63, 36],
            [17.07, -20.43, 9],
            [-38.25, 18.39, 9],
            [2.25, -5.65, 5],
            [-16.88, 7.6, 5],
        ].some(
            ([x, z, size], i) =>
                rings[i].length !== size || rings[i][0][0] !== x || rings[i][0][1] !== z,
        )
    )
        return null;

    const [wall, east, west, right, left] = rings.map((ring) => ring.map(([x, z]) => [x, 13.2, z]));
    // Local meters along the entrance and back toward the park.
    const ridge = (u, v, height = 20) => [0.808 * u + 0.589 * v, height, -0.589 * u + 0.808 * v];
    // Ridge junctions run from left to right as seen from the Blue Fountain.
    //   a----b----c----d----e
    //   w    |    |    |    m
    //   f----g----h----i----j
    const front = [-46, -20, -1, 21, 46].map((u) => ridge(u, -12.8));
    const back = [-46, -22, -1, 21, 46].map((u) => ridge(u, 18));
    const w = ridge(-46, 2);
    const m = ridge(46, 3);
    const [a, b, c, d, e] = front;
    const [f, g, h, i, j] = back;
    c[1] = 24;
    // The transverse ridge dies into the rear face of the shaft.
    wall[21][1] = wall[22][1] = 20;

    const positions = [];
    const colors = [];
    const uv = [];
    /**
     * @param {number[]} origin
     * @param {number[][]} chain
     * @param {import('three').ColorRepresentation} [shade]
     * @param {((point: number[]) => number[]) | null} [gableUV]
     */
    function fan(origin, chain, shade, gableUV = null, cap = false) {
        const color = new Color(shade ?? (gableUV ? '#fff4d6' : 0xffffff));
        for (let k = 1; k < chain.length; k++) {
            const triangle = [origin, chain[k - 1], chain[k]];
            const local = triangle.map(([x, y, z]) => [
                0.808 * x - 0.589 * z,
                y,
                0.589 * x + 0.808 * z,
            ]);
            // Use the dominant horizontal contour axis. Height measures drop from the ridge.
            const [[u, y, v], [r, h, t], [l, j, m]] = local;
            const du = (r - u) * (j - y) - (l - u) * (h - y);
            const dv = (t - v) * (j - y) - (m - v) * (h - y);
            const peak = Math.max(20, y, h, j);
            const axis = Math.abs(du) > Math.abs(dv) ? 0 : 2;
            for (const [index, point] of triangle.entries()) {
                positions.push(...point);
                colors.push(color.r, color.g, color.b);
                if (shade) uv.push(0.5, 0.5);
                else if (gableUV) uv.push(...gableUV(point));
                else if (cap) uv.push(local[index][axis] / 2.2, 0.98 - (26.5 - point[1]) / 7.6);
                else
                    uv.push(
                        local[index][axis] / 4,
                        0.98 - ((peak - point[1]) / (peak - 13.2)) * 0.94,
                    );
            }
        }
    }

    function hip(index, u, end) {
        const start = wall[index],
            finish = wall[index + 1];
        const peak = ridge(u, -22, 22);
        fan(peak, [start, finish]);
        fan(end, [start, peak, finish]);
        return peak;
    }
    const corners = [hip(34, -46, a), hip(13, 45, e)];

    // Rounded shoulders and central niche, mirrored about the entrance.
    const start = wall[24],
        finish = wall[25];
    const facade = (x, y) => [
        start[0] + (finish[0] - start[0]) * x,
        y,
        start[2] + (finish[2] - start[2]) * x,
    ];
    const half = [
        [0, 13.2],
        [0.025, 14.6],
        [0.07, 15.5],
        [0.13, 16],
        [0.16, 16.1],
        [0.18, 17.4],
        [0.22, 18.3],
        [0.28, 18.8],
        [0.32, 18.9],
        [0.34, 20.1],
        [0.38, 21],
        [0.405, 21.2],
        [0.42, 22.5],
        [0.45, 23.5],
    ];
    const outline = [...half, [0.5, 24], ...half.toReversed().map(([x, y]) => [1 - x, y])];
    const edge = outline.map(([x, y]) => facade(x, y));
    const inner = outline.map(([x, y]) => facade(0.5 + (x - 0.5) * 0.95, 13.2 + (y - 13.2) * 0.95));
    inner[0] = start;
    inner[inner.length - 1] = finish;
    for (let k = 1; k < edge.length; k++) {
        if (k < edge.length - 1) fan(inner[k - 1], [inner[k], edge[k]], masonry.trim);
        if (k > 1) fan(inner[k - 1], [edge[k], edge[k - 1]], masonry.trim);
    }
    fan(facade(0.5, 14), [...inner.toReversed(), finish], masonry.civicWall);
    // Keep the diamond band parallel to the entrance ridge on both slopes.
    const crest = facade(0.5, 24);
    const dx = crest[0] - c[0],
        dz = crest[2] - c[2];
    const run = Math.hypot(dx, dz);
    fan(c, edge, undefined, ([x, y, z]) => {
        const along = ((x - c[0]) * dx + (z - c[2]) * dz) / run;
        const across = ((x - c[0]) * dz - (z - c[2]) * dx) / run;
        return [along / 4, 0.98 - Math.hypot(across, 24 - y) / 15];
    });
    fan(a, [wall[29], ...wall.slice(30, 35)]);
    fan(b, [...wall.slice(26, 30), a]);
    fan(c, [wall[25], wall[26], b]);
    fan(c, [d, wall[21], wall[22], wall[23], wall[24]]);
    fan(d, [e, wall[19], wall[20], wall[21]]);
    fan(e, wall.slice(14, 20));

    // Outer hips and rear slopes.
    fan(w, [a, wall[0], wall[1], f]);
    fan(f, [wall[1], wall[2], wall[3], wall[4], g]);
    fan(g, [wall[4], wall[5], wall[6], h]);
    fan(h, [wall[6], wall[7], i]);
    fan(i, [wall[7], wall[8], wall[9], j]);
    fan(j, [...wall.slice(9, 13), m]);
    fan(m, [wall[12], wall[13], e]);

    // Valley lines run from each courtyard corner to a ridge junction.
    /**
     * @param {number} k
     * @param {number[][]} corners Courtyard corners: north-west, north-east, south-east, south-west.
     */
    function court(k, [nw, ne, se, sw]) {
        const l = front[k],
            r = front[k + 1],
            s = back[k + 1],
            t = back[k];
        fan(l, [t, sw, nw, ne, r]);
        fan(s, [r, ne, se, sw, t]);
    }
    court(1, left);
    court(2, right);
    fan(a, [west[0], west[1], b]);
    fan(g, [b, west[1], west[2], west[3], f]);
    fan(w, [f, ...west.slice(3), a]);
    fan(d, [i, east[7], east[0], east[1], e]);
    fan(j, [east[6], east[7], i]);
    fan(m, [e, ...east.slice(1, 7), j]);

    const surfaceVertices = positions.length / 3;
    // Profiles use height and circumradius in metres. Half-step rotation puts
    // a flat face toward the fountain. Decreasing angles keep normals outward.
    /**
     * A turned profile of `sides` faces around a centre point.
     * @param {readonly number[]} center [x, y, z]
     * @param {number} sides
     * @param {readonly (readonly [number, number, string?])[]} courses Height, radius and
     *   shade of each ring; a band without a shade gets the roof ceramic and ribs.
     * @param {number} [depthRatio]
     */
    function profile([x, , z], sides, courses, depthRatio = 1) {
        let previous;
        for (const [height, radius, shade] of courses) {
            const ring = Array.from({ length: sides }, (_, k) => {
                const angle = -Math.PI / 2 - ((k - 0.5) * 2 * Math.PI) / sides;
                const [dx, y, dz] = ridge(
                    radius * Math.cos(angle),
                    radius * depthRatio * Math.sin(angle),
                    height,
                );
                return [x + dx, y, z + dz];
            });
            if (previous) {
                for (let k = 0; k < sides; k++) {
                    const next = (k + 1) % sides;
                    fan(previous[k], [previous[next], ring[next], ring[k]], shade, null, true);
                    if (!shade) {
                        // Narrow ceramic ribs follow the break in pitch.
                        const rib = (points, neighbor) => {
                            const [u, y, v] = points[k];
                            const dx = points[neighbor][0] - u,
                                dz = points[neighbor][2] - v;
                            const t = 0.09 / Math.hypot(dx, dz);
                            return [u + dx * t, y + 0.055, v + dz * t];
                        };
                        const prev = (k + sides - 1) % sides;
                        const low = rib(previous, next);
                        const high = rib(ring, next);
                        const top = ring[k].with(1, height + 0.065);
                        const bottom = previous[k].with(1, previous[k][1] + 0.065);
                        fan(
                            bottom,
                            [low, high, top, rib(ring, prev), rib(previous, prev)],
                            masonry.trim,
                        );
                    }
                }
            }
            if (!previous) fan([x, height, z], [ring[0], ...ring.toReversed()], masonry.shadow);
            previous = ring;
        }
        return previous.map(([u, , v]) => [u, v]);
    }
    function finial(center, base, scale) {
        profile(
            center,
            8,
            [
                [-0.1, 0.16],
                [0.4, 0.12],
                [0.6, 0.36],
                [0.9, 0.36],
                [1.1, 0.12],
                [2, 0.01],
            ].map(([y, r]) => [base + y * scale, r * scale, masonry.stone]),
        );
    }
    for (const corner of corners) finial(corner, 22, 0.85);
    profile(w, 8, [
        [17, 1.6],
        [21, 1.6, masonry.copper],
        [22, 1.4, masonry.shadow],
        [22.2, 1.9, masonry.copper],
        [24.6, 0.15, masonry.copper],
    ]);
    finial(w, 24.6, 0.55);

    // East cupola. The drum sits astride the ridge, with one arched light per bay.
    // Its plain wall runs straight into the tiles; the ridge covers the sills on either side.
    const patina = '#7f9888';
    const seam = '#4c665c';
    const iron = '#282635';
    const drum = profile(m, 10, [
        [16, 2],
        [20.66, 2, patina],
    ]);
    // Three scallops per bay. Join the wavy hem to the drum underneath
    // and to a level ring above, so snow can settle on the flared skirt.
    const rim = (step, radius, y) => {
        const angle = -Math.PI / 2 - ((step - 2.5) * 2 * Math.PI) / 120;
        const [x, , z] = ridge(radius * Math.cos(angle), radius * Math.sin(angle));
        return [m[0] + x, y, m[2] + z];
    };
    // Five hem segments share each straight edge of the 24-sided skirt.
    const skirt = (step) => {
        const start = step - (step % 5);
        const a = rim(start, 2.12, 20.74);
        const b = rim(start + 5, 2.12, 20.74);
        return a.map((v, i) => v + ((b[i] - v) * (step - start)) / 5);
    };
    const hem = (step) => rim(step, 2.23, 20.43 + 0.16 * Math.abs(Math.sin((step * Math.PI) / 4)));
    for (let k = 0; k < 120; k++) {
        const a = hem(k),
            b = hem(k + 1);
        fan(a, [b, skirt(k + 1), skirt(k)], patina);
        fan(b, [a, rim(k, 1.88, 20.66), rim(k + 1, 1.88, 20.66)], seam);
    }
    profile(m, 24, [
        [20.74, 2.12],
        [21.25, 1.73, patina],
        [21.6, 1.6, patina],
        [21.66, 1.65, seam],
        [22.14, 1.53, patina],
        [22.2, 1.57, seam],
        [22.68, 1.43, patina],
        [22.74, 1.47, seam],
        [23.16, 1.15, patina],
        [23.23, 1.18, seam],
        [23.52, 0.73, patina],
        [23.62, 0.1, seam],
    ]);

    const crown = Array.from({ length: 25 }, (_, k) => rim(k * 5, 0.1, 23.62));
    fan([m[0], 23.62, m[2]], crown, iron);

    // Dark triangular vents above each rolled seam, following the pitch.
    for (const [y, radius, taper] of [
        [21.66, 1.65, 0.06],
        [22.2, 1.57, 0.07],
        [22.74, 1.47, 0.19],
    ]) {
        for (let k = 0; k < 120; k += 5) {
            const peak = rim(k + 2.5, radius - taper, y + 0.25);
            fan(peak, [rim(k + 0.8, radius, y + 0.025), rim(k + 4.2, radius, y + 0.025)], iron);
        }
    }

    // The sun faces the east approach. Give both sides the same open silhouette.
    const sun = (x, y) => [m[0] + 0.589 * x, 25.88 + y, m[2] + 0.808 * x];
    function wrought(points) {
        fan(points[0], points.slice(1), iron);
        fan(points[0], points.slice(1).reverse(), iron);
    }
    wrought([sun(-0.06, -2.32), sun(0.06, -2.32), sun(0.035, 0.4), sun(-0.035, 0.4)]);
    wrought([sun(-0.4, -0.04), sun(0.4, -0.04), sun(0.4, 0.04), sun(-0.4, 0.04)]);
    for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
            const y = -2.12 + i * 0.31;
            const x = side * (0.32 - i * 0.032);
            wrought([sun(0, y), sun(x, y + 0.18), sun(x, y + 0.26), sun(0, y + 0.1)]);
        }
    }
    const ray = (k, r) => sun(r * Math.cos((k * Math.PI) / 12), r * Math.sin((k * Math.PI) / 12));
    for (let k = 0; k < 24; k++) {
        wrought([ray(k, 0.36), ray(k, 0.46), ray(k + 1, 0.46), ray(k + 1, 0.36)]);
        wrought([ray(k, 0.46), ray(k + 0.5, 0.79), ray(k + 1, 0.46)]);
    }
    // Seat the skirt inside the return at wall[26]–wall[27]. Its front
    // edge meets the cornice without exposing the dark underside below it.
    const turret = ridge(-15.25, -20.49);
    // The entrance bay is rectangular. Its four hips meet under the ball.
    const turretWalls = profile(
        turret,
        4,
        [
            [12.6, 4.25],
            [13.1, 4.65, masonry.stone],
            [18.6, 4.65, masonry.civicWall],
        ],
        0.9,
    );
    profile(
        turret,
        4,
        [
            [18.6, 4.65],
            [19, 4.95, masonry.trim],
            [19.35, 5.2, masonry.wood],
            [20.5, 4.15],
            [26.5, 0.13],
        ],
        0.9,
    );
    finial(turret, 26.5, 0.9);

    const openings = reliefGeometry([
        [
            [start[0], start[2]],
            [finish[0], finish[2]],
            (length, rect, polygon) => {
                const x = length / 2;
                polygon(arch(x, 19.5, 3.2, 21, 1.65), masonry.trim, 0.08);
                polygon(arch(x, 19.85, 2.5, 21, 1.28), '#324454', 0.1);
                if (arms) {
                    // Stone lip and gilt border stand proud of the blue recess.
                    const border = (scale) => [
                        ...shield.map(([y, w]) => [x - w * scale, 20.08 + y * scale]),
                        ...shield.toReversed().map(([y, w]) => [x + w * scale, 20.08 + y * scale]),
                    ];
                    polygon(border(1.21), masonry.shadow, 0.13);
                    polygon(border(1.16), masonry.trim, 0.17);
                    polygon(border(1.075), '#d5a345', 0.21);
                }
                for (let n = -4; n <= 4; n++) {
                    polygon(arch(x + n * 1.1, 16, 0.8, 17.3, 0.45), masonry.glass, 0.08);
                }
            },
        ],
        ...drum.map((point, i) => [
            point,
            drum[(i + 1) % drum.length],
            (length, rect, polygon) => {
                const x = length / 2;
                polygon(arch(x, 18.3, 1, 19.52, 0.56), seam, 0.025);
                polygon(arch(x, 18.35, 0.9, 19.52, 0.5), '#405368', 0.05);
                rect(x - 0.03, 18.35, 0.06, 1.66, iron, 0.07);
                for (const y of [18.76, 19.14, 19.52]) rect(x - 0.45, y, 0.9, 0.05, iron, 0.07);
            },
        ]),
        ...turretWalls.map((point, i) => [
            point,
            turretWalls[(i + 1) % 4],
            (length, rect, polygon) => {
                const center = length / 2;
                for (const offset of [-1.3, 0, 1.3]) {
                    const x = center + offset;
                    polygon(arch(x, 14.8, 1.24, 17, 0.78), masonry.trim, 0.04);
                    polygon(arch(x, 15, 0.93, 17, 0.55), masonry.glass, 0.06);
                }
                // Small curved dormer in the flared foot of the pyramid.
                const dormer = arch(center, 19, 3.4, 19.44, 1.25);
                for (let j = 1; j < dormer.length; j++) {
                    const a = dormer[j - 1],
                        b = dormer[j];
                    polygon(
                        [
                            [...a, -0.8],
                            [...b, -0.8],
                            [...b, 0.42],
                            [...a, 0.42],
                        ],
                        masonry.wood,
                    );
                }
                polygon(dormer, masonry.trim, 0.42);
                polygon(arch(center, 19, 3, 19.4, 1.09), masonry.civicWall, 0.45);
                polygon(arch(center, 19, 1.44, 19.25, 0.54), masonry.shadow, 0.48);
            },
        ]),
    ]);
    positions.push(...openings.attributes.position.array);
    colors.push(...openings.attributes.color.array);
    while (uv.length < (positions.length / 3) * 2) uv.push(0.5, 0.5);

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    geometry.userData.surfaceVertices = surfaceVertices;
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.name = 'City Hall roof';
    if (arms) mesh.add(cityArms(arms, start, finish));
    return mesh;
}
