// The visible sky: soft clouds over the smooth gradient of daylight.js. The
// GPU paints the clouds into a texture and a dome shows them. While the walk
// draws frames the clouds drift with the wind and slowly change shape; a still
// view keeps them still and costs nothing. Reflections use the plain gradient.
//
// Two textures take turns. One is on show and slides with the wind. The other
// gets the clouds of a few seconds later, a few rows per frame, and then fades
// in. The slide lines both up, so the change does not show.
import {
    BackSide,
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    LinearFilter,
    Mesh,
    OrthographicCamera,
    PerspectiveCamera,
    RepeatWrapping,
    ShaderMaterial,
    SphereGeometry,
    Vector2,
    Vector3,
    WebGLRenderTarget,
} from 'three';

/** @import { Texture, WebGLRenderer } from 'three' */

/**
 * The shapes of one sky. The light preset colors them.
 *
 * @typedef {object} Shapes
 * @property {number} cover Share of the sky the lower clouds fill, about 0 to 1.
 * @property {number} streaks Strength of the high streaks.
 * @property {number} scale Size of the lower clouds: a larger number makes them smaller.
 * @property {number} group How often fields of cloud and open sky take turns.
 * @property {number} spread Difference between those fields and the open sky.
 * @property {number} edge Softness of the outline.
 * @property {number} heaps Round heaps (1) or torn shreds (0).
 * @property {number} tall Height of the heaps over their flat base; 0 is a flat sheet.
 * @property {number} fans Curl and reach of the high streaks.
 * @property {number} rows Squeeze along the wind, which lines clouds up in rows.
 */

/** @type {Record<string, Shapes>} */
export const SKIES = {
    // Torn fair-weather clouds under high streaks.
    mixed: {
        cover: 0.56,
        streaks: 1,
        scale: 1.55,
        group: 0.33,
        spread: 0.34,
        edge: 0.3,
        heaps: 0,
        tall: 0,
        fans: 0,
        rows: 1,
    },
    // Only high ice clouds, combed by the wind.
    cirrus: {
        cover: 0,
        streaks: 1.6,
        scale: 1.55,
        group: 0.33,
        spread: 0.34,
        edge: 0.3,
        heaps: 0,
        tall: 0,
        fans: 1,
        rows: 1,
    },
    // Separate white heaps with flat bases.
    cumulus: {
        cover: 0.62,
        streaks: 0,
        scale: 1.9,
        group: 0.45,
        spread: 0.3,
        edge: 0.1,
        heaps: 1,
        tall: 0.2,
        fans: 0,
        rows: 1,
    },
    // A mackerel sky: small flakes in rows.
    mackerel: {
        cover: 0.72,
        streaks: 0.4,
        scale: 6,
        group: 0.11,
        spread: 0.45,
        edge: 0.4,
        heaps: 0.75,
        tall: 0,
        fans: 1,
        rows: 1.7,
    },
    // A broad soft layer with windows of open sky.
    broken: {
        cover: 0.85,
        streaks: 0,
        scale: 1.1,
        group: 0.5,
        spread: 0.3,
        edge: 0.34,
        heaps: 0.35,
        tall: 0,
        fans: 0,
        rows: 1.3,
    },
};

/**
 * Picks a sky at random, never the same one twice in a row. A known name in
 * `fixed` always wins, for links and pictures that must repeat.
 *
 * @param {string | null} [fixed]
 * @param {() => number} [random]
 * @returns {(opening?: string) => Shapes}
 */
export function createSkyPicker(fixed, random = Math.random) {
    const names = Object.keys(SKIES);
    let last = '';
    return (opening) => {
        if (fixed && Object.hasOwn(SKIES, fixed)) return SKIES[fixed];
        if (opening && !last && Object.hasOwn(SKIES, opening)) {
            last = opening;
            return SKIES[last];
        }
        const others = names.filter((name) => name !== last);
        last = others[Math.floor(random() * others.length)];
        return SKIES[last];
    };
}

/**
 * @typedef {object} Clouds
 * @property {number} veil Opacity of the high streaks.
 * @property {number} opacity Opacity of the lower clouds.
 * @property {number} lit Color of the edges that face the light.
 * @property {number} shade Color of the thick, cooler undersides.
 * @property {number} gain Brightness of the lit color.
 * @property {number} rim Extra light around the sun.
 */

// Two textures with four bytes per texel: 8 MB in all.
const WIDTH = 2048;
const HEIGHT = 512;
// Seconds one texture leads: half to paint the next one, half to fade.
export const PERIOD = 12;
// Speed on the flat cloud layer, about half a degree of sky per second. The
// wind blows along the high streaks.
const WIND = new Vector2(0.82, -0.57).multiplyScalar(0.016);
// How fast the shapes change. It stays well below the wind.
const CHANGE = 0.0025;
// A longer gap between frames is a pause, not a slow frame.
const LONGEST_GAP = 0.25;
// A new light paints its clouds over some thirty frames. They fade in after that.
export const STRIP = 16;
const APPEAR = 0.8;
// Milliseconds after the first frame when the other programs start to compile.
const PREPARE_AFTER = 500;

// From the spawn toward the City Hall tower. The sky stays open around it.
const TOWER = new Vector3(28, 60, 33).normalize();

const MAPPING = /* glsl */ `
	// A flat layer overhead shrinks toward the horizon. The offset stands for
	// the curve of the Earth and keeps far clouds from collapsing into lines.
	const float CURVE = 0.16;
`;

/**
 * The sky as the dome shows it, for the uniforms that `createCloudDome` returns.
 * `skyColor` also gives the share of the sky that clouds cover there. It needs
 * the chunk `common`.
 */
export const SKY_LOOKUP = /* glsl */ `
	uniform sampler2D gradient;
	uniform sampler2D shown;
	uniform sampler2D next;
	uniform vec2 shownSlide;
	uniform vec2 nextSlide;
	uniform float fade;
	uniform float peak;
	uniform float presence;
	${MAPPING}
	// The clouds that the wind carried to this point of the layer.
	vec4 clouds( sampler2D painted, vec2 plane ) {
		float r = dot( plane, plane );
		// Back from the layer to the sine of the altitude.
		float up = ( sqrt( max( 1.0 + r - r * CURVE * CURVE, 0.0 ) ) - r * CURVE ) / ( 1.0 + r );
		return texture2D( painted, vec2(
			atan( plane.y, plane.x ) * RECIPROCAL_PI2 + 0.5,
			asin( clamp( up, 0.0, 1.0 ) ) / PI_HALF ) );
	}
	vec3 skyColor( vec3 direction, out float covered ) {
		float up = clamp( direction.y, 0.0, 1.0 );
		// Half a texel up, the gradient holds the exact horizon color of the fog.
		vec3 color = texture2D( gradient, vec2(
			atan( direction.z, direction.x ) * RECIPROCAL_PI2 + 0.5,
			asin( up ) / PI + 0.5 + 0.5 / 256.0 ) ).rgb;
		vec2 plane = direction.xz / ( up + CURVE );
		vec4 cloud = mix( clouds( shown, plane - shownSlide ), clouds( next, plane - nextSlide ), fade );
		cloud *= vec4( vec3( sqrt( presence ) ), presence );
		covered = cloud.a;
		return color * ( 1.0 - cloud.a ) + cloud.rgb * cloud.rgb * peak;
	}
`;

const PAINT = /* glsl */ `
	uniform vec3 sunlight;
	uniform vec3 tower;
	uniform vec3 lit;
	uniform vec3 shade;
	uniform float cover;
	uniform float streaks;
	uniform float scale;
	uniform float group;
	uniform float spread;
	uniform float edge;
	uniform float heaps;
	uniform float tall;
	uniform float fans;
	uniform float rows;
	uniform float veil;
	uniform float opacity;
	uniform float rim;
	uniform float peak;
	uniform vec2 drift;
	uniform float change;
	varying vec2 vUv;
	${MAPPING}

	// Integer noise looks alike on every GPU, unlike sine-based noise.
	uint scramble( ivec2 cell ) {
		uint n = uint( cell.x ) * 1597334677u ^ uint( cell.y ) * 3812015801u;
		n = ( n ^ ( n >> 15 ) ) * 2246822519u;
		n = ( n ^ ( n >> 13 ) ) * 3266489917u;
		return n ^ ( n >> 16 );
	}
	float lattice( ivec2 cell ) {
		return float( scramble( cell ) >> 8 ) / 16777215.0;
	}
	float noise( vec2 p ) {
		ivec2 cell = ivec2( floor( p ) );
		vec2 f = fract( p );
		f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
		return mix(
			mix( lattice( cell ), lattice( cell + ivec2( 1, 0 ) ), f.x ),
			mix( lattice( cell + ivec2( 0, 1 ) ), lattice( cell + ivec2( 1, 1 ) ), f.x ),
			f.y );
	}
	// Each octave turns, so the grid does not show.
	float layers( vec2 p, int octaves ) {
		float sum = 0.0, weight = 0.5, total = 0.0;
		for ( int i = 0; i < octaves; i ++ ) {
			sum += weight * noise( p );
			total += weight;
			weight *= 0.5;
			p = mat2( 1.6, 1.2, -1.2, 1.6 ) * p + 17.3;
		}
		return sum / total;
	}
#ifdef HEAPS
	// Height of the nearest of many round heaps, one per cell.
	float heap( vec2 p ) {
		ivec2 cell = ivec2( floor( p ) );
		vec2 f = fract( p );
		float height = 0.0;
		for ( int i = 0; i < 9; i ++ ) {
			ivec2 near = ivec2( i % 3, i / 3 ) - 1;
			// One number holds the place and the size.
			uint n = scramble( cell + near );
			vec3 heap = vec3( uvec3( n, n >> 10, n >> 20 ) & 1023u ) / 1023.0;
			vec2 gap = vec2( near ) + 0.15 + 0.7 * heap.xy - f;
			height = max( height, 1.0 - length( gap ) / ( 0.6 + 0.5 * heap.z ) );
		}
		return height;
	}
#endif
	float puffs( vec2 p, float level, int octaves ) {
		// Broad fields of cloud with open sky between them.
		float field = noise( p * group + 4.7 ) - 0.5;
		vec2 bend = vec2( noise( p * 0.9 + 31.0 + change ), noise( p * 0.9 + 57.0 - change ) ) - 0.5;
		// Along the wind, then across it.
		vec2 q = rows == 1.0 ? p : mat2( 0.82, 0.57, -0.57, 0.82 ) * p * vec2( rows, 1.0 );
		float shape = layers( q + 0.7 * bend, octaves );
#ifdef HEAPS
		// Small heaps on large ones give the crinkled outline.
		vec2 at = q + 0.5 * bend;
		float round = 0.24 + 0.4 * ( shape - 0.5 );
		float weight = 0.4;
		for ( int i = 0; i < octaves - 1 && i < 3; i ++ ) {
			round += weight * heap( at );
			weight *= 0.4;
			at = at * 2.6 + 5.0;
		}
		shape = mix( shape, round, heaps );
#endif
		return smoothstep( level, level + edge, shape + spread * field );
	}

	void main() {
		float altitude = vUv.y * PI_HALF;
		float longitude = ( vUv.x - 0.5 ) * 2.0 * PI;
		vec3 direction = vec3(
			cos( altitude ) * cos( longitude ), sin( altitude ), cos( altitude ) * sin( longitude ) );
		float up = max( direction.y, 0.0 );
		vec2 plane = direction.xz / ( up + CURVE ) - drift;
		vec2 toSun = normalize( sunlight.xz );
		float facing = max( dot( direction, sunlight ), 0.0 );
		float open = smoothstep( 0.86, 0.985, dot( direction, tower ) );
		// Far clouds sink into the haze, so the horizon keeps the fog color.
		float haze = smoothstep( 0.015, 0.24, up );

		// High streaks, combed along one wind direction.
		vec2 wind = mat2( 0.82, 0.57, -0.57, 0.82 ) * plane;
		wind += fans * vec2( 6.3, 2.2 );
		wind += ( 0.55 + 0.4 * fans ) * vec2( noise( wind * 0.8 ), noise( wind * 0.8 + 9.0 ) );
		float combed = layers( vec2( wind.x * 0.75, wind.y * 3.4 ) + 40.0, 6 );
		float patches = smoothstep( 0.35 - 0.2 * fans, 0.75, noise( wind * 0.55 + 12.0 ) );
		float high = min( smoothstep( 0.42, 0.86, combed ) * patches * veil * streaks, 0.95 ) * haze;
		high *= 1.0 - 0.75 * open;
		vec3 color = lit * ( 1.0 + rim * pow( facing, 10.0 ) ) * high;
		float covered = high;

		// Lower clouds. The side with less cloud toward the light is lit, the
		// side behind the body falls into shade.
		vec2 p = plane * scale + vec2( 3.1, 8.4 );
		float level = 0.78 - 0.42 * cover + 0.3 * open;
#ifdef TALL
		// Heaps have height: slices from the base up, each a little smaller. The
		// ray meets the shaded base first and the bright tops behind it.
		vec4 stack = vec4( 0.0 );
		// Far heaps would smear into columns at their full height.
		vec2 rise = tall * plane * scale / max( 1.0, 0.45 * length( plane ) );
		// Mottled bases.
		float mottle = 0.22 * noise( p * 2.3 + 11.0 );
		float below = 0.0;
		for ( int i = 0; i < 12; i ++ ) {
			float h = ( float( i ) + 0.5 ) / 12.0;
			// Leaning the slices away from the light shows the sunny side.
			float dense = puffs( p + h * ( rise - 0.12 * toSun ), level + 0.26 * h * h * h, 4 );
			// A part with nothing under it is an edge, open to the light.
			float bare = i == 0 ? 0.0 : dense - below;
			float light = clamp( 1.25 * h + mottle + 0.7 * bare - 0.1, 0.0, 1.0 );
			below = max( below, dense );
			vec3 cloud = mix( shade, lit, light ) + lit * rim * pow( facing, 14.0 ) * 0.4 * h;
			float alpha = dense * 0.55 * ( 1.0 - stack.a );
			stack += vec4( cloud * alpha, alpha );
			if ( stack.a > 0.97 ) break;
		}
		stack *= opacity * haze;
		color = color * ( 1.0 - stack.a ) + stack.rgb;
		covered = mix( covered, 1.0, stack.a );
#else
		if ( cover > 0.0 ) {
			// The cloud itself, then two looks toward the light.
			vec3 seen = vec3( 0.0 );
			float reach = heaps > 0.0 ? 0.2 : 0.12;
			for ( int i = 0; i < 3; i ++ ) {
				float far = i == 0 ? 0.0 : i == 1 ? reach : 2.8 * reach;
				seen[ i ] = puffs( p + far * toSun, level, i == 2 ? 4 : 6 );
			}
			float body = seen.x;
			float toward = 0.6 * seen.y + 0.4 * seen.z;
			float light = smoothstep( -0.5, 0.55, body - toward + 0.12 - 0.2 * body );
			// Thin parts glow when the sun stands behind them.
			vec3 cloud = mix( shade, lit, light );
			cloud += lit * rim * pow( facing, 14.0 ) * ( 1.0 - 0.75 * body );
			float alpha = ( 1.0 - exp( -2.6 * body ) ) * opacity * haze;
			color = mix( color, cloud, alpha );
			covered = mix( covered, 1.0, alpha );
		}
#endif
		// Square roots spend the eight bits on the dark tones, and a little noise
		// hides the steps between them.
		float grain = ( lattice( ivec2( gl_FragCoord.xy ) ) - 0.5 ) / 255.0;
		gl_FragColor = vec4( sqrt( color / peak ) + grain, covered + grain );
	}
`;

// Three programs instead of one with every branch, which would take seconds to
// compile on some GPUs.
function createPainter(heaps, tall) {
    const triangle = new BufferGeometry();
    triangle.setAttribute(
        'position',
        new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
    );
    const material = new ShaderMaterial({
        uniforms: {
            sunlight: { value: new Vector3() },
            tower: { value: TOWER },
            lit: { value: new Color() },
            shade: { value: new Color() },
            veil: { value: 0 },
            cover: { value: 0 },
            streaks: { value: 0 },
            scale: { value: 0 },
            group: { value: 0 },
            spread: { value: 0 },
            edge: { value: 0 },
            heaps: { value: 0 },
            tall: { value: 0 },
            fans: { value: 0 },
            rows: { value: 0 },
            opacity: { value: 0 },
            rim: { value: 0 },
            peak: { value: 1 },
            drift: { value: new Vector2() },
            change: { value: 0 },
        },
        vertexShader: /* glsl */ `
			varying vec2 vUv;
			void main() {
				vUv = position.xy * 0.5 + 0.5;
				gl_Position = vec4( position.xy, 0.0, 1.0 );
			}`,
        defines: heaps ? (tall ? { HEAPS: 1, TALL: 1 } : { HEAPS: 1 }) : {},
        fragmentShader: `#include <common>\n${PAINT}`,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
    });
    const mesh = new Mesh(triangle, material);
    mesh.frustumCulled = false;
    return mesh;
}

const paintTarget = () =>
    new WebGLRenderTarget(WIDTH, HEIGHT, {
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        wrapS: RepeatWrapping,
        depthBuffer: false,
    });

/**
 * The dome, a function that paints it for a light preset and one that moves the
 * clouds by some seconds. Without a renderer, as in the tests, the dome stays
 * hidden.
 *
 * @param {WebGLRenderer} [renderer]
 */
export function createCloudDome(renderer, onPoster = () => false) {
    let shown = paintTarget();
    let next = paintTarget();
    const sky = {
        /** @type {{ value: Texture | null }} */
        gradient: { value: null },
        shown: { value: shown.texture },
        next: { value: next.texture },
        shownSlide: { value: new Vector2() },
        nextSlide: { value: new Vector2() },
        fade: { value: 0 },
        peak: { value: 1 },
        presence: { value: 1 },
    };
    // Passes that swap in their own material must not see a small sphere around
    // the origin, so its real size lies beyond every far plane.
    const dome = new Mesh(
        new SphereGeometry(1e6, 32, 24),
        new ShaderMaterial({
            uniforms: sky,
            vertexShader: /* glsl */ `
				varying vec3 vDirection;
				#include <common>
				void main() {
					vDirection = position;
					// Around the camera at any height, right on the far plane.
					gl_Position = projectionMatrix * vec4( mat3( viewMatrix ) * ( position * 1e-5 ), 1.0 );
					gl_Position.z = gl_Position.w;
					// The overhead map has a parallel projection and shows no sky.
					if ( ! isPerspectiveMatrix( projectionMatrix ) ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
				}`,
            fragmentShader: /* glsl */ `
				varying vec3 vDirection;
				#include <common>
				${SKY_LOOKUP}
				void main() {
					vec3 direction = normalize( vDirection );
					float covered;
					vec3 color = skyColor( direction, covered );
					gl_FragColor = vec4( color, 1.0 );
					#include <tonemapping_fragment>
					#include <colorspace_fragment>
				}`,
            side: BackSide,
            depthWrite: false,
        }),
    );
    dome.name = 'Sky dome';
    dome.frustumCulled = false;
    // After the city, so hidden sky costs nothing.
    dome.renderOrder = 1;
    dome.visible = Boolean(renderer);

    // One painter per program, and whether it can draw without a wait.
    const painters = {
        shreds: { mesh: createPainter(false, false), ready: false },
        heaps: { mesh: createPainter(true, false), ready: false },
        tall: { mesh: createPainter(true, true), ready: false },
    };
    let painter = painters.shreds;
    const camera = new OrthographicCamera();
    let time = 0;
    // The moment the texture on show took the lead, and the rows ready in the
    // other one.
    let started = 0;
    let rows = 0;
    // Rows painted in the texture on show.
    let painted = 0;
    // Each texture holds the clouds for the middle of its time on show.
    const moment = (lead) => started + (0.25 + lead) * PERIOD;

    function paintRows(target, lead, from, to) {
        if (!renderer || to <= from) return;
        const { drift, change } = painter.mesh.material.uniforms;
        drift.value.copy(WIND).multiplyScalar(moment(lead));
        change.value = CHANGE * moment(lead);
        target.scissorTest = true;
        target.scissor.set(0, from, WIDTH, to - from);
        const previous = renderer.getRenderTarget();
        renderer.setRenderTarget(target);
        renderer.render(painter.mesh, camera);
        renderer.setRenderTarget(previous);
        painter.ready = true;
    }

    // Compiles a painter in the background. One drawn pixel then finishes the
    // work that some drivers leave for the first use.
    async function prepare(one) {
        if (!renderer || one.ready) return;
        const pixel = new WebGLRenderTarget(1, 1, { depthBuffer: false });
        const into = (draw) => {
            const previous = renderer.getRenderTarget();
            renderer.setRenderTarget(pixel);
            const result = draw();
            renderer.setRenderTarget(previous);
            return result;
        };
        try {
            await into(() => renderer.compileAsync(one.mesh, camera));
            if (!one.ready) into(() => renderer.render(one.mesh, camera));
        } catch (error) {
            console.warn('The clouds compile on first use instead.', error);
        }
        one.ready = true;
        pixel.dispose();
    }

    // One after another, so the page stays smooth meanwhile.
    async function prepareAll() {
        for (const one of Object.values(painters)) await prepare(one);
    }

    function slide() {
        const phase = (time - started) / PERIOD;
        const mix = Math.min(Math.max(2 * phase - 1, 0), 1);
        sky.fade.value = mix * mix * (3 - 2 * mix);
        sky.shownSlide.value.copy(WIND).multiplyScalar(time - moment(0));
        sky.nextSlide.value.copy(WIND).multiplyScalar(time - moment(1));
    }

    /**
     * Paints all at once, or with `gradual` over the next frames. The sky stays
     * clear until then.
     *
     * @param {Texture} gradient
     * @param {Vector3} sunlight
     * @param {Clouds} clouds
     * @param {Shapes} shapes
     * @param {boolean} [gradual]
     */
    function paint(gradient, sunlight, clouds, shapes, gradual = false) {
        painter = shapes.tall ? painters.tall : shapes.heaps ? painters.heaps : painters.shreds;
        const { uniforms } = painter.mesh.material;
        const lit = uniforms.lit.value.set(clouds.lit).multiplyScalar(clouds.gain);
        const peak = Math.max(lit.r, lit.g, lit.b) * (1 + clouds.rim);
        uniforms.sunlight.value.copy(sunlight);
        uniforms.shade.value.set(clouds.shade);
        uniforms.peak.value = sky.peak.value = peak;
        for (const name of /** @type {const} */ (['veil', 'opacity', 'rim'])) {
            uniforms[name].value = clouds[name];
        }
        for (const [name, value] of Object.entries(shapes)) uniforms[name].value = value;
        sky.gradient.value = gradient;
        // Every sky opens on the same view of itself.
        time = started = 0;
        rows = 0;
        painted = gradual ? 0 : HEIGHT;
        sky.presence.value = gradual ? 0 : 1;
        paintRows(shown, 0, 0, painted);
        slide();
    }

    /** @param {number} seconds */
    function advance(seconds) {
        if (painted < HEIGHT) {
            if (!painter.ready) return;
            const from = painted;
            painted = Math.min(from + STRIP, HEIGHT);
            paintRows(shown, 0, from, painted);
            return;
        }
        sky.presence.value = Math.min(sky.presence.value + seconds / APPEAR, 1);
        time += seconds;
        const ready = Math.min(Math.ceil((2 * HEIGHT * (time - started)) / PERIOD), HEIGHT);
        paintRows(next, 1, rows, ready);
        rows = Math.max(rows, ready);
        if (time - started >= PERIOD) {
            [shown, next] = [next, shown];
            sky.shown.value = shown.texture;
            sky.next.value = next.texture;
            started += PERIOD;
            rows = 0;
        }
        slide();
    }

    /** Whether a new sky still needs frames to appear. */
    const appearing = () => painted < HEIGHT || sky.presence.value < 1;

    /** Completes a new sky at once, for a picture that cannot wait. */
    function finish() {
        paintRows(shown, 0, painted, HEIGHT);
        painted = HEIGHT;
        sky.presence.value = 1;
    }

    let last = 0;
    dome.onBeforeRender = (_renderer, _scene, view) => {
        if (!(view instanceof PerspectiveCamera)) return;
        const now = performance.now() / 1000;
        if (!last) setTimeout(prepareAll, PREPARE_AFTER);
        const gap = now - last;
        // An effect pass can draw the dome twice in one frame.
        if (gap < 0.002) return;
        last = now;
        if (!onPoster()) advance(gap < LONGEST_GAP ? gap : 0);
    };
    return { dome, uniforms: sky, paint, advance, appearing, finish };
}

/**
 * Keeps frames coming while the clouds should move, also where nothing else in
 * view does, as in a look straight up.
 *
 * @param {{ add: (feature: object) => () => void }} clock
 * @returns {(moving: boolean) => void}
 */
export function createCloudMotion(clock) {
    /** @type {(() => void) | null} */
    let stop = null;
    return (moving) => {
        if (moving) stop ??= clock.add({});
        else {
            stop?.();
            stop = null;
        }
    };
}
