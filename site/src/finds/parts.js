import { Mesh, SphereGeometry } from 'three';
import { detailGeometry, livingMaterial } from '../kit/detail-mesh.js';

export const oval = (x, y, z, w, h, d) =>
    new SphereGeometry(1, 10, 7).scale(w, h, d).translate(x, y, z);

/** @param {import('../kit/detail-mesh.js').DetailPart[]} parts */
export const piece = (parts) => new Mesh(detailGeometry(parts), livingMaterial);
