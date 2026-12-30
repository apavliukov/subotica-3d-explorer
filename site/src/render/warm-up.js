import { InstancedMesh, Mesh } from 'three';

// Draws one frame with frustum culling off, so every mesh, texture and shader
// program reaches the GPU at once. Without it, each object uploads the first
// time it enters the view, which stalls the walk at that spot the first time
// only (docs/PERFORMANCE.md). Call it behind the welcome card, and again after
// a change that recompiles materials, such as a new time or effect chain.
//
// A mesh with `userData.seasonal` that waits for its season draws nothing, but
// its shaders compile here too. Otherwise the first change of season would stall.
export function drawEverything(scene, draw) {
    const culled = [];
    /** @type {Mesh[]} */
    const waiting = [];
    scene.traverse((object) => {
        if (object instanceof Mesh && object.userData.seasonal && !object.visible) {
            object.visible = true;
            object.geometry.setDrawRange(0, 0);
            waiting.push(object);
        }
        if (object.frustumCulled) {
            object.frustumCulled = false;
            culled.push(object);
        }
    });
    try {
        draw();
    } finally {
        for (const object of culled) object.frustumCulled = true;
        for (const mesh of waiting) {
            mesh.visible = false;
            mesh.geometry.setDrawRange(0, Infinity);
            // The buffers stay out of GPU memory until their season.
            mesh.geometry.dispose();
            if (mesh instanceof InstancedMesh) mesh.dispose();
        }
    }
}
