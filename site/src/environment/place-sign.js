import { BoxGeometry, CircleGeometry, RingGeometry, Group, Mesh, Vector3 } from 'three';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';
import { places, READING_DISTANCE } from '../ui/places.js';

/** @import { Place } from '../ui/places.js' */

// Visitor aids on open paving, not survey features.
const tilt = -0.42;
const height = 1.16;
const signs = places.map((place) => {
    const front = new Vector3(place.front[0], 0, place.front[1]).normalize();
    return { place, front, centre: new Vector3(place.x, height, place.z) };
});
const projected = new Vector3();

function signGeometry() {
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const parts = [];
    const wood = '#74452c',
        edge = '#492f24',
        brass = '#daa854',
        ink = '#34271b';
    function block(width, h, depth, y, color) {
        parts.push([new BoxGeometry(width, h, depth).translate(0, y, 0), color]);
    }
    block(0.29, 0.065, 0.29, 0.0325, edge);
    block(0.18, 0.22, 0.18, 0.155, wood);
    block(0.19, 0.025, 0.19, 0.265, brass);
    block(0.135, 0.87, 0.135, 0.7, wood);
    block(0.19, 0.06, 0.19, 0.96, edge);
    function face(shape, x, y, z, color) {
        parts.push([shape.translate(x, y, z).rotateX(tilt).translate(0, height, 0), color]);
    }
    face(new BoxGeometry(0.62, 0.44, 0.092), 0, 0, 0, edge);
    face(new BoxGeometry(0.6, 0.42, 0.025), 0, 0, 0.05, wood);
    face(new BoxGeometry(0.55, 0.37, 0.012), 0, 0, 0.068, brass);
    face(new RingGeometry(0.13, 0.145, 40), 0, 0, 0.076, ink);
    face(new CircleGeometry(0.023, 16), 0, 0.071, 0.076, ink);
    for (const [x, y, w, h] of [
        [0, -0.026, 0.036, 0.11],
        [0, -0.078, 0.086, 0.017],
        [-0.012, 0.023, 0.054, 0.016],
    ]) {
        face(new BoxGeometry(w, h, 0.004), x, y, 0.077, ink);
    }
    for (const x of [-0.243, 0.243])
        for (const y of [-0.15, 0.15]) face(new CircleGeometry(0.011, 8), x, y, 0.076, edge);
    return detailGeometry(parts);
}

/** One sign per place, sharing a geometry; each is culled on its own. */
export function createPlaceSigns() {
    const group = new Group();
    const geometry = signGeometry();
    // The tilted brass face must stay legible even when nearby furniture is snowy.
    const material = detailMaterial.clone();
    material.userData.snowless = true;
    for (const { place, front } of signs) {
        const mesh = new Mesh(geometry, material);
        mesh.name = `Information sign: ${place.name}`;
        mesh.position.set(place.x, 0, place.z);
        mesh.rotation.y = Math.atan2(front.x, front.z);
        mesh.receiveShadow = true;
        group.add(mesh);
    }
    return group;
}

export function hitsSign(x, z, clearance) {
    return places.some(
        (place) => (x - place.x) ** 2 + (z - place.z) ** 2 < (0.31 + clearance) ** 2,
    );
}

/**
 * The place whose sign face is under a point of the view, by default its
 * centre. Touch users get a target of at least 44 px even at the far edge.
 * @returns {Place | null}
 */
export function signTarget(camera, width, height, x = width / 2, y = height / 2) {
    for (const { place, front, centre } of signs) {
        const d = centre.distanceTo(camera.position);
        if (d > READING_DISTANCE || front.dot(camera.position) <= front.dot(centre)) continue;
        const p = projected.copy(centre).addScaledVector(front, 0.07).project(camera);
        if (p.z < -1 || p.z > 1) continue;
        const scale = (height * camera.projectionMatrix.elements[5]) / (2 * d);
        if (
            Math.abs(((p.x + 1) * width) / 2 - x) <= Math.max(22, 0.31 * scale) &&
            Math.abs(((1 - p.y) * height) / 2 - y) <= Math.max(22, 0.22 * scale)
        )
            return place;
    }
    return null;
}
