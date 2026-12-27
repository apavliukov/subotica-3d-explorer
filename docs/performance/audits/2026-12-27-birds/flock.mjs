import {
    BufferGeometry,
    DoubleSide,
    Float32BufferAttribute,
    InstancedMesh,
    Matrix4,
    ShaderMaterial,
    Sphere,
    Vector3,
} from "three";

export function makeFlock(scene, clock) {
    const bounds = new Sphere(
        new Vector3(102.493114, 14.362763, -26.914764),
        5,
    );
    const geometry = new BufferGeometry();
    // Local +Z follows the tangent. Only the two wing tips rotate.
    geometry.setAttribute(
        "position",
        new Float32BufferAttribute(
            [
                0, 0, 0.19, -0.045, 0, 0, 0, 0, -0.17, 0.045, 0, 0, -0.34, 0,
                -0.08, 0.34, 0, -0.08,
            ],
            3,
        ),
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 4, 1, 1, 4, 2, 0, 3, 5, 3, 2, 5]);
    const material = new ShaderMaterial({
        side: DoubleSide,
        uniforms: { time: clock.elapsed },
        vertexShader: `
            uniform float time;
            void main() {
                float id = float(gl_InstanceID);
                float flap = .85 * sin(29.0 * time + id * 2.4);
                vec3 p = position;
                if (abs(p.x) > .1) {
                    p.y = abs(p.x) * sin(flap);
                    p.x *= cos(flap);
                }
                float a = time * 1.7;
                mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
                vec3 offset = instanceMatrix[3].xyz;
                p.xz = turn * (offset.xz + mat2(normalize(offset.xz),
                    normalize(vec2(-offset.z, offset.x))) * p.xz);
                p.y += offset.y;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
            }`,
        fragmentShader: `
            void main() {
                gl_FragColor = vec4(.025, .032, .044, 1.);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
    const birds = new InstancedMesh(geometry, material, 12);
    birds.position.copy(bounds.center);
    // The same world sphere gates both drawing and clock subscription.
    birds.frustumCulled = false;
    birds.visible = false;
    for (let i = 0; i < birds.count; i++) {
        const a = (i * Math.PI) / 6;
        const r = 2.5 + (i % 3) * 0.22;
        const y = [-1.9, 1, 3.3, -0.4][i % 4];
        birds.setMatrixAt(
            i,
            new Matrix4().makeTranslation(r * Math.cos(a), y, r * Math.sin(a)),
        );
    }
    scene.add(birds);
    let stop;
    return (view, active) => {
        birds.visible = active && view.intersectsSphere(bounds);
        if (birds.visible && !stop) stop = clock.add(birds);
        if (!birds.visible && stop) {
            stop();
            stop = undefined;
        }
    };
}
