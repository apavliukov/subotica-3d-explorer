// Audit only. Append to city-hall-facade.js in the temporary build.
import { CanvasTexture, Mesh, SRGBColorSpace } from 'three';
import { applyFinishes, facadeMaterial } from '../kit/materials.js';

export function bakedPortal(facade) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.translate(256, 512);
    ctx.scale(512 / 5.38, -512 / 4.34);
    // Bleed stone beyond the curved silhouette to protect filtered edges.
    ctx.fillStyle = masonry.archStone;
    ctx.fillRect(-2.69, 0, 5.38, 4.34);
    ctx.fillStyle = masonry.plinth;
    ctx.fillRect(-2.69, 0, 5.38, 0.59);
    for (const [points, shade] of [
        [arch(0, 0.045, 4.58, 2.59, 1.34), masonry.plinth],
        [arch(0, 0.045, 4.3, 2.54, 1.23), masonry.shadow],
    ]) {
        ctx.fillStyle = shade;
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = masonry.plinth;
    for (let i = 0; i < 14; i++) ctx.fillRect(-1.92 + i * 0.28, 0.1, 0.045, 2.38);
    ctx.fillRect(-2.15, 2.48, 4.3, 0.09);

    const [start, end] = frontage.find((edge) => edge[3]);
    const geometry = reliefGeometry([[start, end, (length, rectangle, polygon) => {
        const x = length / 2;
        polygon(arch(x, 0.59, 5.38, 2.64, 1.7), masonry.archStone, 0.07);
        rectangle(x - 2.29, 0.045, 4.58, 0.545, masonry.plinth, 0.07);
    }]]);
    applyFinishes(geometry);
    geometry.deleteAttribute('color');
    const p = geometry.attributes.position;
    const uv = [];
    const dx = end[0] - start[0], dz = end[1] - start[1];
    for (let i = 0; i < p.count; i++) {
        const u = ((p.getX(i) + 18.505) * dx + (p.getZ(i) + 24.06) * dz) / Math.hypot(dx, dz);
        uv.push(0.5 + u / 5.38, p.getY(i) / 4.34);
    }
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    const material = facadeMaterial.clone();
    material.vertexColors = false;
    material.map = new CanvasTexture(canvas);
    material.map.colorSpace = SRGBColorSpace;
    const bytes = Object.values(geometry.attributes).reduce((sum, a) => sum + a.array.byteLength, 0);
    if (typeof window !== 'undefined') window.portal = { remaining: facade.geometry.attributes.position.count / 3,
        triangles: p.count / 3, bytes, mipmaps: material.map.generateMipmaps };
    return new Mesh(geometry, material);
}
