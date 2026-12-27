import { DoubleSide, Mesh, MeshLambertMaterial, PlaneGeometry } from "three";

export function installFlag(scene, clock, moving) {
    const geometry = new PlaneGeometry(1.2, 0.7, 16, 4);
    geometry.computeBoundingSphere();
    geometry.boundingSphere.radius = Math.hypot(0.6, 0.35, 0.12);
    const material = new MeshLambertMaterial({
        color: 0xb53627,
        side: DoubleSide,
    });
    const flag = new Mesh(geometry, material);
    flag.position.set(42.68, 2.6, 42);
    scene.add(flag);
    material.onBeforeCompile = (shader) => {
        shader.uniforms.flagTime = moving ? clock.elapsed : { value: 0 };
        shader.vertexShader =
            "uniform float flagTime;\n" +
            shader.vertexShader.replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
                transformed.z += .12 * uv.x * sin(6.2831853 * uv.x + .6 * uv.y - 3.14159265 * flagTime);`,
            );
    };
    let stop;
    return (view, active) => {
        const visible = moving && active && view.intersectsObject(flag);
        if (visible && !stop) stop = clock.add(flag);
        if (!visible && stop) {
            stop();
            stop = null;
        }
    };
}
