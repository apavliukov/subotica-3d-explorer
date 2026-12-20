import {
  Color, DataTexture, DataUtils, DirectionalLight, EquirectangularReflectionMapping,
  Fog, HalfFloatType, HemisphereLight, LinearFilter, RGBAFormat, Vector3,
} from 'three';

function skyTexture(horizon, sunlight) {
  const width = 512, height = 256;
  const pixels = new Uint16Array(width * height * 4);
  const zenith = new Color(0x427fe0);
  const ground = new Color(0x82796c);
  const color = new Color();
  const direction = new Vector3();
  let offset = 0;
  for (let y = 0; y < height; y++) {
    const latitude = Math.PI * ((y + 0.5) / height - 0.5);
    const altitude = Math.sin(latitude);
    const radius = Math.cos(latitude);
    const base = horizon.clone().lerp(altitude > 0 ? zenith : ground,
      1 - Math.pow(1 - Math.abs(altitude), altitude > 0 ? 2 : 12));
    for (let x = 0; x < width; x++) {
      const longitude = 2 * Math.PI * ((x + 0.5) / width - 0.5);
      direction.set(radius * Math.cos(longitude), altitude, radius * Math.sin(longitude));
      const cosine = Math.max(0, direction.dot(sunlight));
      // Broad atmospheric glow and a compact HDR highlight for reflections.
      color.copy(base).addScalar(0.48 * cosine ** 12 + 12 * cosine ** 1800);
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

export function addDaylight(scene) {
  scene.fog = new Fog(0xdbe6ed, 120, 390);
  // A softer warm bounce keeps shaded plaster legible under ACES.
  scene.add(new HemisphereLight(0xd3e6ff, 0xffebda, 1.8));
  const sun = new DirectionalLight(0xfff3e3, 2.95);
  sun.position.set(-210, 260, -175);
  sun.castShadow = true;
  // Cover the 300 m square at a fixed texel grid, including the tower.
  const shadow = sun.shadow;
  Object.assign(shadow.camera, { left: -215, right: 215, bottom: -155, top: 195, near: 100, far: 600 });
  shadow.camera.updateProjectionMatrix();
  shadow.mapSize.set(4096, 4096);
  shadow.normalBias = 0.055;
  shadow.radius = 1.6;
  // Only the viewer moves. Reuse the first depth pass in both views.
  shadow.autoUpdate = false;
  shadow.needsUpdate = true;
  scene.add(sun);

  scene.background = scene.environment = skyTexture(scene.fog.color, sun.position.clone().normalize());
  scene.environmentIntensity = 0.38;
}
