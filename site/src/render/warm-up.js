// Draws one frame with frustum culling off, so every mesh, texture and shader
// program reaches the GPU at once. Without it, each object uploads the first
// time it enters the view, which stalls the walk at that spot the first time
// only (docs/PERFORMANCE.md). Call it behind the welcome card, and again after
// a change that recompiles materials, such as a new time or effect chain.
export function drawEverything(scene, draw) {
    const culled = [];
    scene.traverse((object) => {
        if (object.frustumCulled) {
            object.frustumCulled = false;
            culled.push(object);
        }
    });
    try {
        draw();
    } finally {
        for (const object of culled) object.frustumCulled = true;
    }
}
