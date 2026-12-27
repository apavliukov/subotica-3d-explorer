import { Matrix4, Sphere, Vector3 } from "three";

export function installWind(scene, clock) {
    scene.updateMatrixWorld();
    let group;
    scene.traverse((o) => {
        if (o.name === "Square trees" && o.count === 18) group = o;
    });
    const position = group.geometry.attributes.position;
    const bounds = [];
    for (let i = 4; i < 10; i++) {
        const m = new Matrix4();
        group.getMatrixAt(i, m);
        m.premultiply(group.matrixWorld);
        const sphere = new Sphere().setFromPoints(
            Array.from({ length: position.count }, (_, j) =>
                new Vector3().fromBufferAttribute(position, j).applyMatrix4(m),
            ),
        );
        sphere.radius += 0.04;
        bounds.push(sphere);
    }
    group.material = group.material.clone();
    group.material.onBeforeCompile = (shader) => {
        shader.uniforms.windTime = clock.elapsed;
        shader.vertexShader =
            "uniform float windTime;\n" +
            shader.vertexShader.replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
            if (gl_InstanceID >= 4 && gl_InstanceID < 10) {
                mat4 world = modelMatrix * instanceMatrix;
                float y = (world * vec4(transformed, 1.)).y;
                float w = clamp((y - 2.) / 5.5, 0., 1.);
                transformed += inverse(mat3(world)) * vec3(.04 * sin(1.570796327 * windTime) * w * w, 0., 0.);
            }`,
            );
    };
    let stop;
    return (view, active) => {
        const visible = active && bounds.some((s) => view.intersectsSphere(s));
        if (visible && !stop) stop = clock.add(group);
        if (!visible && stop) {
            stop();
            stop = null;
        }
    };
}
