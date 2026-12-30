// The brighter stars at their real places, as over Subotica on a late December
// evening: Orion stands in the south. They are one draw of a few hundred soft
// points behind the city. The stars stay still, so they need no frames.
import {
    AdditiveBlending,
    BufferGeometry,
    Float32BufferAttribute,
    MathUtils,
    PerspectiveCamera,
    Points,
    ShaderMaterial,
    Vector2,
} from 'three';
import { SKY_LOOKUP } from './clouds.js';
import { CATALOGUE } from './star-catalogue.js';

/** @import { IUniform, Vector3 } from 'three' */

const LATITUDE = MathUtils.degToRad(46.1);
// Sidereal time in degrees, 22:00 on 29 December. It never changes, so links
// and pictures repeat.
const SIDEREAL = 73;

/**
 * @typedef {object} Star
 * @property {[number, number, number]} direction East, up and south, of length 1.
 * @property {number} magnitude
 * @property {number} color B-V: below 0 blue, above 1 orange.
 */

/** @returns {Star[]} The stars above the horizon, brightest first. */
export function visibleStars() {
    return CATALOGUE.trim()
        .split(',')
        .map((entry) => {
            const [ascension, declination, magnitude, color] = entry
                .trim()
                .split(' ')
                .map((tenths) => Number(tenths) / 10);
            const hour = MathUtils.degToRad(SIDEREAL - ascension);
            const height = MathUtils.degToRad(declination);
            const across = Math.cos(height) * Math.cos(hour);
            const along = Math.sin(height);
            return {
                direction: /** @type {[number, number, number]} */ ([
                    -Math.cos(height) * Math.sin(hour),
                    along * Math.sin(LATITUDE) + across * Math.cos(LATITUDE),
                    across * Math.sin(LATITUDE) - along * Math.cos(LATITUDE),
                ]),
                magnitude,
                color,
            };
        })
        .filter(({ direction }) => direction[1] > 0.03);
}

const vertexShader = /* glsl */ `
	attribute float magnitude;
	attribute float tint;
	uniform vec3 moonPlace;
	uniform vec3 moonSun;
	uniform float moonRadius;
	uniform float pixels;
	varying vec3 vLight;
	varying vec3 vSky;
	varying float vSoftness;
	varying float vSize;
	#include <common>
	${SKY_LOOKUP}
	void main() {
		gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
		gl_PointSize = 1.0;
		// The overhead map has a parallel projection and shows no sky.
		if ( ! isPerspectiveMatrix( projectionMatrix ) ) return;
		vec3 starRay = mat3( viewMatrix ) * position;
		vec4 clip = projectionMatrix * vec4( starRay, 1.0 );
		if ( clip.w <= 0.0 ) return;
		gl_Position = clip.xyww;

		// Softer than the real scale of brightness, which would leave a few
		// blazing dots and nothing else. The brightest stay below the bloom.
		float light = 0.7 * pow( 10.0, -0.24 * ( magnitude + 1.46 ) );
		// The light of the town drowns the stars low over the roofs.
		light *= smoothstep( 0.02, 0.5, position.y );
		float covered;
		vSky = skyColor( position, covered );
		light *= presence * ( 1.0 - smoothstep( 0.02, 0.32, covered ) );
		// Moonlight, strongest around the disc.
		vec3 moon = normalize( moonPlace - cameraPosition );
		float apart = distance( position, moon );
		// Match the billboard even at the edge of the view. Hide a whole
		// point before its soft edge can overlap the unlit lunar surface.
		vec3 ray = mat3( viewMatrix ) * moon;
		if ( moonRadius > 0.0 && ray.z < 0.0 ) {
			float offset = length( starRay.xy * (ray.z / starRay.z) - ray.xy );
			float margin = max( 0.006, 3.0 / pixels );
			light *= smoothstep( moonRadius + margin, moonRadius + 2.0 * margin, offset );
		}
		light *= 1.0 - 0.5 * ( 1.0 + moonSun.z ) * ( 0.3 + 0.7 * exp( -8.0 * apart * apart ) );
		if ( light < 0.002 ) {
			gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
			return;
		}

		// A spot at least this wide keeps its light while it moves between pixels.
		// A coarser frame spreads the same light over the wider spot.
		float ideal = 0.0012 * ( 1.0 + 0.5 * smoothstep( 0.1, 0.6, light ) ) * pixels;
		vSoftness = max( ideal, 0.85 );
		light *= ideal * ideal / ( vSoftness * vSoftness );
		vec3 hue = mix( vec3( 0.8, 0.89, 1.0 ), vec3( 1.0, 0.8, 0.58 ), clamp( 0.5 * tint + 0.1, 0.0, 1.0 ) );
		vLight = light * hue;
		vSize = gl_PointSize = ceil( 6.0 * vSoftness ) + 1.0;
	}
`;

const fragmentShader = /* glsl */ `
	varying vec3 vLight;
	varying vec3 vSky;
	varying float vSoftness;
	varying float vSize;
	vec3 encoded( vec3 light ) {
		#ifdef TONE_MAPPING
			light = toneMapping( light );
		#endif
		return linearToOutputTexel( vec4( light, 1.0 ) ).rgb;
	}
	void main() {
		vec2 away = ( gl_PointCoord - 0.5 ) * vSize / vSoftness;
		vec3 star = vLight * exp( -0.5 * dot( away, away ) );
		// Only what the star adds to the sky, also where the output is not linear.
		gl_FragColor = vec4( max( encoded( vSky + star ) - encoded( vSky ), 0.0 ), 0.0 );
	}
`;

/**
 * @param {Record<string, IUniform>} sky The uniforms of the cloud dome.
 * @param {{ place: Vector3, sun: Vector3, radius: number }} moon
 * @param {boolean} visible False without a renderer, as in the tests.
 */
export function createStars(sky, moon, visible) {
    const stars = visibleStars();
    const geometry = new BufferGeometry();
    const attribute = (name, values, size) =>
        geometry.setAttribute(name, new Float32BufferAttribute(values, size));
    attribute(
        'position',
        stars.flatMap(({ direction }) => direction),
        3,
    );
    attribute(
        'magnitude',
        stars.map(({ magnitude }) => magnitude),
        1,
    );
    attribute(
        'tint',
        stars.map(({ color }) => color),
        1,
    );
    const pixels = { value: 1 };
    const points = new Points(
        geometry,
        new ShaderMaterial({
            uniforms: {
                ...sky,
                moonPlace: { value: moon.place },
                moonSun: { value: moon.sun },
                moonRadius: { value: 0 },
                pixels,
            },
            vertexShader,
            fragmentShader,
            transparent: true,
            blending: AdditiveBlending,
            premultipliedAlpha: true,
            depthWrite: false,
        }),
    );
    points.name = 'Stars';
    points.frustumCulled = false;
    // After the sky dome and before the moon, which covers them.
    points.renderOrder = -2;
    const buffer = new Vector2();
    points.onBeforeRender = (renderer, _scene, camera) => {
        if (!(camera instanceof PerspectiveCamera)) return;
        const height =
            renderer.getRenderTarget()?.height ?? renderer.getDrawingBufferSize(buffer).y;
        // Pixels per radian in the middle of the view.
        pixels.value = (camera.projectionMatrix.elements[5] * height) / 2;
    };
    return {
        points,
        /** @param {number} [faintest] Magnitude of the faintest star to show. */
        show(faintest = -Infinity) {
            const count = stars.filter(({ magnitude }) => magnitude <= faintest).length;
            points.material.uniforms.moonRadius.value = moon.radius;
            geometry.setDrawRange(0, count);
            points.visible = visible && count > 0;
        },
    };
}
