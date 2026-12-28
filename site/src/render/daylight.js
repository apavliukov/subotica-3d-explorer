import { addMoon } from './moon.js';
import {
    Color,
    DataTexture,
    DataUtils,
    DirectionalLight,
    EquirectangularReflectionMapping,
    Fog,
    HalfFloatType,
    HemisphereLight,
    LinearFilter,
    RGBAFormat,
    Vector3,
} from 'three';

/**
 * @typedef {object} Lighting
 * @property {[number, number, number]} position Sun position relative to the target.
 * @property {number} sun
 * @property {number} power
 * @property {number} exposure
 * @property {number} sky
 * @property {number} ground
 * @property {number} fill
 * @property {number} environment
 * @property {number} horizon
 * @property {number} band Haze between the horizon and the zenith.
 * @property {number} zenith
 * @property {number} [soil] Color below the horizon, seen in reflections.
 * @property {number} glow
 */

/** @type {Record<string, Lighting>} */
const lighting = {
    noon: {
        position: [-210, 260, -175],
        sun: 0xfff3e3,
        power: 2.95,
        exposure: 0.85,
        sky: 0xd3e6ff,
        ground: 0xffebda,
        fill: 1.8,
        environment: 0.38,
        horizon: 0xdbe6ed,
        band: 0xdbe6ed,
        zenith: 0x427fe0,
        glow: 0xffffff,
    },
    golden: {
        position: [-350, 68, 135],
        sun: 0xffb562,
        power: 4.2,
        exposure: 0.8,
        sky: 0xb5ccff,
        ground: 0xffc39b,
        fill: 1.47,
        environment: 0.32,
        horizon: 0xffcc94,
        band: 0xffb383,
        zenith: 0x5479b4,
        glow: 0xffaf52,
    },
    dusk: {
        position: [-350, -22, 135],
        sun: 0xff7344,
        power: 0,
        exposure: 0.88,
        sky: 0xa9c1f5,
        ground: 0xe8b3a4,
        fill: 1.32,
        environment: 0.23,
        horizon: 0xf6a56c,
        band: 0xb8748c,
        zenith: 0x2b3a70,
        glow: 0xff6631,
    },
    // A clear night after the last twilight. The faint light in the sky comes
    // from the town, so the horizon stays warmer than the zenith.
    night: {
        position: [-350, -160, 135],
        sun: 0x9db8ff,
        power: 0,
        exposure: 0.95,
        sky: 0x7f97d6,
        ground: 0x6f6676,
        fill: 0.85,
        environment: 0.5,
        horizon: 0x3a3648,
        band: 0x232a45,
        zenith: 0x0b1430,
        soil: 0x16161c,
        glow: 0x000000,
    },
};

function skyTexture(horizon, sunlight, preset) {
    const glow = new Color(preset.glow);
    const width = 512,
        height = 256;
    const pixels = new Uint16Array(width * height * 4);
    const zenith = new Color(preset.zenith);
    const band = new Color(preset.band);
    const ground = new Color(preset.soil ?? 0x82796c);
    const color = new Color();
    const direction = new Vector3();
    let offset = 0;
    for (let y = 0; y < height; y++) {
        const latitude = Math.PI * ((y + 0.5) / height - 0.5);
        const altitude = Math.sin(latitude);
        const radius = Math.cos(latitude);
        const base = horizon.clone();
        if (altitude <= 0) {
            base.lerp(ground, 1 - (1 + altitude) ** 12);
        } else if (preset === lighting.noon) {
            base.lerp(zenith, 1 - (1 - altitude) ** 2);
        } else {
            // Keep a band of warm haze above the roofline even when looking up.
            base.lerp(band, Math.min(1, altitude / 0.26));
            base.lerp(zenith, 1 - (1 - altitude) ** 2.2);
        }
        for (let x = 0; x < width; x++) {
            const longitude = 2 * Math.PI * ((x + 0.5) / width - 0.5);
            direction.set(radius * Math.cos(longitude), altitude, radius * Math.sin(longitude));
            const cosine = Math.max(0, direction.dot(sunlight));
            // Broad atmospheric glow and a compact HDR highlight for reflections.
            color.copy(base);
            if (preset === lighting.noon) {
                color.addScalar(0.48 * cosine ** 12 + 12 * cosine ** 1800);
            } else {
                const disk = preset.power ? 18 * cosine ** 4200 : 0;
                const strength = 1.55 * cosine ** 9 + 2.8 * cosine ** 120 + disk;
                color.r += glow.r * strength;
                color.g += glow.g * strength;
                color.b += glow.b * strength;
            }
            pixels[offset++] = DataUtils.toHalfFloat(color.r);
            pixels[offset++] = DataUtils.toHalfFloat(color.g);
            pixels[offset++] = DataUtils.toHalfFloat(color.b);
            pixels[offset++] = DataUtils.toHalfFloat(1);
        }
    }
    const sky = new DataTexture(pixels, width, height, RGBAFormat, HalfFloatType);
    sky.mapping = EquirectangularReflectionMapping;
    sky.minFilter = sky.magFilter = LinearFilter;
    sky.needsUpdate = true;
    return sky;
}

export function addDaylight(scene, initial = 'noon', renderer, phase = '') {
    const showMoon = addMoon(scene, phase);
    scene.fog = new Fog(0xdbe6ed, 120, 390);
    const fill = new HemisphereLight();
    const sun = new DirectionalLight();
    scene.add(fill, sun);
    const shadow = sun.shadow;
    Object.assign(shadow.camera, {
        left: -215,
        right: 215,
        bottom: -155,
        top: 195,
        near: 100,
        far: 600,
    });
    shadow.camera.updateProjectionMatrix();
    shadow.mapSize.set(4096, 4096);
    shadow.normalBias = 0.055;
    shadow.radius = 1.6;
    shadow.autoUpdate = false;

    let current;
    function setTime(time) {
        const preset = lighting[time] ?? lighting.noon;
        if (preset === current) return;
        current = preset;
        showMoon(preset === lighting.night);
        fill.color.set(preset.sky);
        fill.groundColor.set(preset.ground);
        fill.intensity = preset.fill;
        sun.position.set(...preset.position);
        sun.color.set(preset.sun);
        sun.intensity = preset.power;
        sun.castShadow = preset.power > 0;
        shadow.needsUpdate = sun.castShadow;
        scene.fog.color.set(preset.horizon);
        const sky = skyTexture(scene.fog.color, sun.position.clone().normalize(), preset);
        scene.environment?.dispose();
        scene.background = scene.environment = sky;
        scene.environmentIntensity = preset.environment;
        if (renderer) renderer.toneMappingExposure = preset.exposure;
    }
    setTime(initial);
    return setTime;
}
