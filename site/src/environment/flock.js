import {
    BufferGeometry,
    DoubleSide,
    Float32BufferAttribute,
    InstancedMesh,
    Matrix4,
    ShaderMaterial,
    Sphere,
    Vector3,
} from 'three';

export function makeFlock(scene) {
    const bounds = new Sphere(new Vector3(), 5);
    const time = { value: 0 };
    const geometry = new BufferGeometry();
    // Local +Z follows the tangent. Only the two wing tips rotate.
    geometry.setAttribute(
        'position',
        new Float32BufferAttribute(
            [0, 0, 0.19, -0.045, 0, 0, 0, 0, -0.17, 0.045, 0, 0, -0.34, 0, -0.08, 0.34, 0, -0.08],
            3,
        ),
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 4, 1, 1, 4, 2, 0, 3, 5, 3, 2, 5]);
    const material = new ShaderMaterial({
        side: DoubleSide,
        uniforms: { time },
        vertexShader: `
            uniform float time;
            void main() {
                float id = float(gl_InstanceID);
                float glide = smoothstep(-.8, .1, sin(time * 2.3 + id));
                float flap = .15 + .85 * glide * sin(29.0 * time + id * 2.4);
                vec3 p = position;
                if (abs(p.x) > .1) {
                    p.y = abs(p.x) * sin(flap);
                    p.x *= cos(flap);
                }
                p += instanceMatrix[3].xyz;
                p.y += .28 * sin(time * 2. + id);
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
    birds.name = 'Liberty Square pigeons';
    // The same world sphere gates both drawing and clock subscription.
    birds.frustumCulled = false;
    birds.visible = false;
    for (let i = 0; i < birds.count; i++) {
        const a = (i * Math.PI) / 6;
        const r = 2.5 + (i % 3) * 0.22;
        const y = [-0.9, 0.45, 1.3, -0.2][i % 4];
        birds.setMatrixAt(i, new Matrix4().makeTranslation(r * Math.cos(a), y, r * Math.sin(a)));
    }
    scene.add(birds);
    return (t, view, warm) => {
        time.value = t;
        // Fly past the tower on the descent, then wheel over the open paving.
        const a = t * 0.45 + 1.12;
        const climb = Math.min(1, Math.max(0, -t / 7));
        const high = climb * climb * (3 - 2 * climb);
        bounds.center.set(
            -21 + 14 * Math.cos(a) + 35 * high,
            10 + 2 * Math.sin(2 * a) + 43 * high,
            -43 + 9 * Math.sin(a) - 4 * high,
        );
        birds.position.copy(bounds.center);
        birds.rotation.y = Math.atan2(-14 * Math.sin(a), 9 * Math.cos(a));
        birds.visible = warm || Boolean(view?.intersectsSphere(bounds));
        return birds.visible;
    };
}
