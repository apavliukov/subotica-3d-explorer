import { CircleGeometry, Float32BufferAttribute, InstancedMesh, MeshBasicMaterial } from 'three';

export function contactShadows(name, count) {
    const disc = new CircleGeometry(1, 16).rotateX(-Math.PI / 2);
    const colors = new Float32Array(disc.attributes.position.count * 4);
    colors[3] = 0.52;
    disc.setAttribute('color', new Float32BufferAttribute(colors, 4));
    const material = new MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
    });
    const shadows = new InstancedMesh(disc, material, count);
    shadows.name = name;
    shadows.frustumCulled = false;
    return shadows;
}
