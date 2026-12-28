// The tone curve of the walk. ACES bends each channel on its own, which
// pushed the City Hall red toward a flat dark mass in the evening. This curve
// compresses the brightest channel and scales the other two with it, so a
// surface keeps its hue and saturation at any light level.
import { ShaderChunk } from 'three';

const PLACEHOLDER = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

// Direct rendering and OutputPass include the same chunk, so a frame looks
// alike with and without effects.
const CURVE = /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
	color = max( color * toneMappingExposure, vec3( 0.0 ) );
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < 1e-5 ) return vec3( 0.0 );
	// A soft toe, a straight middle and a long shoulder that ends at white.
	float bent = peak * ( peak + 0.022 ) / ( peak * ( 0.985 * peak + 0.25 ) + 0.082 );
	color *= bent / peak;
	// Very bright light burns out to white instead of a flat pure hue.
	float white = 1.0 - 1.0 / ( 0.3 * max( 0.0, peak - 0.9 ) + 1.0 );
	color = mix( color, vec3( bent ), white );
	// Slightly cool shadows and warm highlights.
	color *= mix( vec3( 0.97, 0.995, 1.05 ), vec3( 1.015, 1.0, 0.975 ), smoothstep( 0.04, 0.6, bent ) );
	return clamp( color, 0.0, 1.0 );
}`;

/** Gives Three.js `CustomToneMapping` the curve above. Call before the first compile. */
export function installColorGrade() {
    const chunk = ShaderChunk.tonemapping_pars_fragment;
    if (chunk.includes(CURVE)) return;
    if (!chunk.includes(PLACEHOLDER)) {
        throw new Error('CustomToneMapping changed in Three.js; update installColorGrade.');
    }
    ShaderChunk.tonemapping_pars_fragment = chunk.replace(PLACEHOLDER, CURVE);
}
