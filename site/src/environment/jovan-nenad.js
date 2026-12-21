import {
    BoxGeometry,
    CanvasTexture,
    CylinderGeometry,
    Float32BufferAttribute,
    IcosahedronGeometry,
    Mesh,
    MeshLambertMaterial,
    SRGBColorSpace,
} from 'three';
import { context2d } from '../kit/canvas-context.js';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

// OSM node 926778154 v11. Bearing inferred from frames 049 and 076.
const x = 70.77,
    z = -36.41;
const radius = 6.2;
const marble = '#dcd9d0';
const relief = '#bbb9b4';
const shadow = '#918f89';

export function monumentObstacle(clearance) {
    return [x, z, (radius + clearance) ** 2];
}

// Local +Z faces forward. The cloaked ruler and the two attendants look
// in three different directions, with the attendants standing on side ledges.
function figure(cloak, robe) {
    /** @type {DetailPart[]} */
    const parts = [];
    function rod(a, b, r, end, color = marble) {
        parts.push([taperedRod(a, b, r, end, 7), color]);
    }
    function carve(cx, cy, cz, w, h, d, color = marble) {
        parts.push([new IcosahedronGeometry(1).scale(w, h, d).translate(cx, cy, cz), color]);
    }

    for (const side of [-1, 1]) {
        const leg = side * 0.14;
        carve(leg, 0.075, 0.075, 0.14, 0.1, 0.24, relief);
        rod([leg, 0.1, 0], [leg, 0.64, 0.03], 0.09, 0.125);
        rod([leg, 0.64, 0.03], [leg, 1.12, 0], 0.125, 0.15);
    }
    rod([0, robe ? 0.12 : 0.91, 0], [0, 1.23, 0], 0.32, 0.22);
    rod([0, 1.2, 0], [0, 1.69, 0], 0.22, 0.31);
    rod([0, 1.18, 0], [0, 1.26, 0], 0.25, 0.25, shadow);
    carve(0, 1.23, 0.245, 0.08, 0.07, 0.04);
    if (cloak) {
        for (let i = -2; i <= 2; i++) {
            rod(
                [i * 0.12, 0.07, -0.22],
                [i * 0.12, 1.72, -0.15],
                0.12,
                0.13,
                i % 2 ? relief : marble,
            );
        }
    }
    for (const side of [-1, 1]) {
        const elbow = [side * 0.33, 1.37, 0.015];
        const hand = robe
            ? [side * 0.065, 1.48, 0.3]
            : side === -1
              ? [0, 1.35, 0.34]
              : [0.32, 1, 0.12];
        carve(side * 0.26, 1.65, 0, 0.18, 0.15, 0.21);
        rod([side * 0.28, 1.65, 0], elbow, 0.13, 0.095, relief);
        rod(elbow, hand, 0.1, 0.066);
        carve(...hand, 0.075, 0.1, 0.08, relief);
    }
    rod([0, 1.66, 0], [0, 1.86, 0], 0.16, 0.1, relief);
    carve(0, 1.97, 0.04, 0.17, 0.235, 0.18);
    carve(0, 1.97, 0.202, 0.042, 0.07, 0.05);
    if (cloak) {
        // Sword held point down, with a swept crossguard below the right hand.
        rod([0, 0.06, 0.36], [0, 1.24, 0.36], 0.012, 0.05, relief);
        rod([0, 1.22, 0.36], [0, 1.51, 0.36], 0.032, 0.032, shadow);
        carve(0, 1.51, 0.36, 0.055, 0.065, 0.055);
        for (const side of [-1, 1]) {
            rod([0, 1.24, 0.36], [side * 0.19, 1.15, 0.36], 0.032, 0.02, relief);
            carve(side * 0.14, 0.65, 0.14, 0.12, 0.12, 0.055, relief);
        }
    }
    if (robe) {
        carve(0, 1.84, 0.125, 0.135, 0.18, 0.105, relief);
        rod([0, 2.07, 0], [0, 2.19, 0], 0.2, 0.16, relief);
    } else {
        carve(0, 2.04, 0, 0.225, 0.215, 0.235, relief);
        rod([0, 2.025, 0], [0, 2.065, 0], 0.23, 0.22);
    }
    return parts;
}

// Reserve the left half of the marble map for the inscribed face.
// The white corner keeps the vertex colours of the bench and planting intact.
function monumentMaterial(geometry, blocks) {
    if (typeof document === 'undefined') return detailMaterial;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = context2d(canvas);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 85; i++) {
        ctx.beginPath();
        for (let u = 0; u <= 512; u += 4) {
            const v = i * 12 - u * 0.62 + 9 * Math.sin(i + u / 47) + 2 * Math.sin(u / 9 + i);
            ctx.lineTo(u, v);
        }
        ctx.lineWidth = 1 + (i % 8);
        ctx.strokeStyle = 'rgba(90, 85, 88, 0.08)';
        ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(464, 0, 48, 48);
    ctx.fillStyle = '#292622';
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px serif';
    ctx.fillText('Ц А Р', 128, 167);
    ctx.fillText('ЈОВАН НЕНАД', 128, 207, 204);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;

    const { position, normal } = geometry.attributes;
    const uv = new Float32Array(position.count * 2);
    uv.fill(0.95);
    let index = 0;
    for (const [block] of blocks) {
        const end = index + block.index.count;
        for (; index < end; index++) {
            const y = position.getY(index);
            const across =
                Math.abs(normal.getX(index)) > 0.7 ? position.getZ(index) : position.getX(index);
            if (block.name === 'Inscribed pillar' && normal.getZ(index) > 0.99) {
                uv[2 * index] = 0.25 + across * 0.43;
                uv[2 * index + 1] = (y - 3.2) / 2.34;
            } else {
                uv[2 * index] = 0.72 + across * 0.08;
                uv[2 * index + 1] = 0.1 + y * 0.13;
            }
        }
    }
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    return new MeshLambertMaterial({ vertexColors: true, map });
}

export function addMonument(scene) {
    /** @type {DetailPart[]} */
    const parts = [];
    const blocks = [];
    function slab(width, depth, bottom, height, color = marble, topWidth = width) {
        const block = new BoxGeometry(width, height, depth);
        const vertices = block.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
            if (vertices.getY(i) > 0) vertices.setX(i, (vertices.getX(i) * topWidth) / width);
        }
        block.computeVertexNormals();
        blocks.push([block.translate(0, bottom + height / 2, 0), color]);
        return block;
    }
    function disc(r, bottom, height, color) {
        parts.push([
            new CylinderGeometry(r, r, height, 64).translate(0, bottom + height / 2, 0),
            color,
        ]);
    }
    disc(radius - 0.12, 0, 0.34, '#79756c');
    disc(radius - 0.04, 0.34, 0.055, '#362d28');
    // Three concentric timber boards in each bay. Inscribe the outer corners
    // in the collision circle and leave narrow joints between boards.
    const bays = 40;
    const outer = radius * Math.cos(Math.PI / bays);
    for (let i = 0; i < bays; i++) {
        const angle = (i * 2 * Math.PI) / bays;
        for (let j = 0; j < 3; j++) {
            const r = outer - 0.075 - j * 0.166;
            const length = 2 * (r - 0.075) * Math.tan(Math.PI / bays) - 0.01;
            const board = new BoxGeometry(length, 0.065, 0.15).translate(0, 0.4275, r);
            parts.push([board.rotateY(angle), ['#824c37', '#744331', '#8a5139'][(i + j) % 3]]);
        }
    }
    disc(5.63, 0.395, 0.015, '#773f34');
    disc(4.42, 0.41, 0.015, '#d3cfc3');
    for (let i = 0; i < 44; i++) {
        const angle = i * 2.4;
        const r = i < 16 ? 3.45 : 5.03;
        const h = (i < 16 ? 0.42 : 0.17) + 0.05 * Math.cos(i);
        parts.push([
            new IcosahedronGeometry(1)
                .scale(h * 1.18, h, h * 1.18)
                .rotateY(angle)
                .translate(r * Math.sin(angle), 0.42 + h * 0.44, r * Math.cos(angle)),
            ['#495b39', '#65774e', '#364d34'][i % 3],
        ]);
    }

    slab(4.9, 4.25, 0.42, 0.2, relief);
    slab(4.25, 3.65, 0.62, 0.2);
    slab(3.4, 2.96, 0.82, 0.2, relief);
    slab(2.68, 2.08, 1.02, 0.64);
    slab(2.2, 1.46, 1.66, 1.04, marble, 2.54);
    slab(1.18, 0.98, 2.7, 0.5, relief);
    slab(1.16, 0.96, 3.2, 2.34, marble, 0.96).name = 'Inscribed pillar';
    slab(0.81, 0.81, 5.54, 0.23, relief);
    for (const side of [-1, 1]) {
        parts.push([new BoxGeometry(0.62, 0.144, 0.72).translate(side * 0.94, 2.772, 0), relief]);
        for (const [shape, color] of figure(false, side === 1)) {
            parts.push([
                shape.rotateY((side * Math.PI) / 2).translate(side * 0.94, 2.844, 0),
                color,
            ]);
        }
    }
    for (const [shape, color] of figure(true, false)) {
        parts.push([shape.scale(1.1, 1.1, 1.1).translate(0, 5.77, 0), color]);
    }
    const geometry = detailGeometry([...blocks, ...parts]);
    const material = monumentMaterial(geometry, blocks);
    geometry.rotateY(Math.atan2(-0.61, -0.79)).translate(x, 0, z);
    const mesh = new Mesh(geometry, material);
    mesh.name = 'Jovan Nenad monument';
    scene.add(mesh);
}
