import { Color, Float32BufferAttribute } from 'three';
import { masonry } from '../kit/materials.js';

// Paint the existing glazing only. Each relief polygon is a triangle fan
// whose first vertex identifies the pane, including the arched tops.
export function eveningLights(scene) {
    const strength = { value: 0 };
    const color = new Color();
    const glass = new Color(masonry.glass).getHex();
    scene.traverse((mesh) => {
        const lamp = mesh.name === 'Square lamps';
        if (!lamp && mesh.name !== 'City Hall facades') return;
        const { position, color: paint } = mesh.geometry.attributes;
        const emission = new Float32Array(position.count);
        for (let i = 0; i < position.count; i += 3) {
            if (color.fromBufferAttribute(paint, i).getHex() !== (lamp ? 0xccc7ad : glass))
                continue;
            const y = position.getY(i);
            if (!lamp && (y < 4 || y > 12)) continue;
            const room =
                Math.floor((position.getX(i) - position.getZ(i) * 0.67) / 5) +
                Math.floor(y / 4) * 7;
            const level = lamp
                ? 3.4
                : Math.sin(room * 14.7) > 0.12
                  ? 0.64 + 0.2 * Math.sin(room)
                  : 0;
            emission.fill(level, i, i + 3);
        }
        mesh.geometry.setAttribute('windowLight', new Float32BufferAttribute(emission, 1));
        // Other objects share the original material, including the moving actors.
        mesh.material = mesh.material.clone();
        mesh.material.onBeforeCompile = (shader) => {
            shader.uniforms.evening = strength;
            shader.vertexShader =
                'attribute float windowLight; varying float vLight;\n' +
                shader.vertexShader.replace(
                    '#include <begin_vertex>',
                    '#include <begin_vertex>\nvLight=windowLight;',
                );
            shader.fragmentShader =
                'uniform float evening; varying float vLight;\n' +
                shader.fragmentShader.replace(
                    '#include <emissivemap_fragment>',
                    '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.,.53,.18)*evening*vLight;',
                );
        };
    });
    return (time) => {
        strength.value = time === 'dusk' ? 1 : time === 'golden' ? 0.38 : 0;
    };
}
