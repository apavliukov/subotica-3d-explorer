import { installMonitor } from './monitor.js';
import './style.css';
import { ACESFilmicToneMapping, OrthographicCamera, PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { createCollisionCheck, createWorld, EYE_HEIGHT, movePlayer, studyOutline } from './world.js';
import { createMinimap } from './minimap.js';
import { createFurnitureCollisionCheck } from './street-furniture.js';
import { readPresets } from './presets.js';
import { createAnimationClock } from './animation-clock.js';

const report = import.meta.env.PROD && location.hostname === 'subotica.pavliukov.com'
  ? installMonitor(window, import.meta.url)
  : () => {};
let startupStage = 'scene';

const worldElement = document.querySelector('#world');
const map = document.querySelector('#map');
const start = document.querySelector('#start');
const reset = document.querySelector('#reset');
const speed = document.querySelector('#speed');
const pace = document.querySelector('#pace');
const walkView = document.querySelector('#walk-view');
const overheadView = document.querySelector('#overhead-view');
const walkHelp = document.querySelector('#walk-help');
const overheadHelp = document.querySelector('#overhead-help');
const reticle = document.querySelector('#reticle');
const status = document.querySelector('#status');
const walkKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);
const presets = readPresets(location.search);
document.documentElement.classList.toggle('cinema', presets.cinema);

function showStatus(message = '') {
  status.textContent = message;
  status.hidden = !message;
}

async function initialize() {
  const response = await fetch(new URL(`${import.meta.env.BASE_URL}scene.json`, document.baseURI));
  if (!response.ok) throw new Error(`Scene data could not be loaded (HTTP ${response.status}).`);
  const data = await response.json();
  if (data.schema_version !== 3 || data.units !== 'm' || data.axes?.join(',') !== 'east,south') {
    throw new Error('The scene data version or coordinate system is unsupported. Rebuild the walk.');
  }

  startupStage = 'initialize';
  const [west, north, east, south] = data.bounds;
  const [spawnX, spawnZ] = data.spawn;
  const drawMap = createMinimap(map, data);
  const walking = new PerspectiveCamera(72, 1, 0.15, 620);
  const overhead = new OrthographicCamera(-1, 1, 1, -1, 0.1, 520);
  const centerX = (west + east) / 2;
  const centerZ = (north + south) / 2;
  overhead.position.set(centerX, 165, centerZ);
  overhead.up.set(0, 0, -1);
  overhead.lookAt(centerX, 0, centerZ);
  const heading = new Vector3();

  function resetWalk() {
    walking.position.set(spawnX, EYE_HEIGHT, spawnZ);
    walking.lookAt(0, 30, -23);
    walking.getWorldDirection(heading);
  }

  resetWalk();
  drawMap(walking.position, heading);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) {
    report('webgl-unavailable');
    showStatus('This browser needs WebGL 2 to open the walk. The study map is available.');
    return;
  }

  canvas.addEventListener('webglcontextlost', () => report('webgl-lost'));
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  // The optional OutputPass reads the same settings as direct rendering.
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, presets.maxPixelRatio));
  worldElement.append(canvas);
  const scene = createWorld(data);
  let composer;
  const { gtao, lens } = presets;
  if ((gtao || lens)
      && renderer.extensions.has('EXT_color_buffer_float')) {
    try {
      const { createWalkComposer } = await import('./postprocessing.js');
      composer = await createWalkComposer(renderer, scene, walking, { gtao, lens });
    } catch (error) {
      console.warn('Postprocessing unavailable, using direct rendering.', error);
    }
  }
  const boundary = studyOutline(data.bounds);
  scene.add(boundary);
  const outsideWalkable = createCollisionCheck(data);
  const hitsFurniture = createFurnitureCollisionCheck(data);
  const blocked = (x, z) => outsideWalkable(x, z) || hitsFurniture(x, z);
  if (blocked(spawnX, spawnZ)) throw new Error('The starting position is obstructed.');
  const lock = new PointerLockControls(walking, canvas);
  const keys = new Set();
  const stride = new Vector3();
  const right = new Vector3();
  let multiplier = 1;

  function cycleSpeed() {
    multiplier = multiplier === 4 ? 1 : multiplier * 2;
    pace.textContent = `${multiplier}×`;
    speed.textContent = `Speed ${multiplier}×`;
  }

  // Animated features register here; P6.1+ read presets.time and presets.mute.
  const clock = createAnimationClock();
  let currentView = 'walk';
  let previous = null;
  let frame = null;
  let contextLost = false;

  function requestFrame() {
    if (!contextLost && frame === null) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = worldElement;
    const aspect = width / Math.max(height, 1);
    renderer.setSize(width, height, false);
    composer?.setSize(width, height);
    walking.aspect = aspect;
    walking.updateProjectionMatrix();
    const halfHeight = Math.max((south - north) / 2 + 7, ((east - west) / 2 + 7) / aspect);
    overhead.left = -halfHeight * aspect;
    overhead.right = halfHeight * aspect;
    overhead.top = halfHeight;
    overhead.bottom = -halfHeight;
    overhead.updateProjectionMatrix();
    requestFrame();
  }

  function updateControls() {
    const isWalk = currentView === 'walk';
    start.hidden = !isWalk || lock.isLocked;
    speed.hidden = !isWalk || lock.isLocked;
    reset.hidden = !isWalk || lock.isLocked;
    walkHelp.hidden = !isWalk;
    overheadHelp.hidden = isWalk;
    reticle.hidden = !lock.isLocked || !isWalk;
    walkView.setAttribute('aria-pressed', String(isWalk));
    overheadView.setAttribute('aria-pressed', String(!isWalk));
  }

  function setView(view) {
    currentView = view;
    if (view === 'overhead' && lock.isLocked) lock.unlock();
    keys.clear();
    showStatus();
    updateControls();
    requestFrame();
  }

  async function beginWalk() {
    if (currentView !== 'walk' || lock.isLocked) return;
    showStatus();
    try {
      await canvas.requestPointerLock();
    } catch {
      showStatus('Mouse capture is unavailable. Click Start walking to try again.');
    }
  }

  speed.addEventListener('click', cycleSpeed);
  start.addEventListener('click', beginWalk);
  canvas.addEventListener('click', beginWalk);
  reset.addEventListener('click', () => {
    resetWalk();
    requestFrame();
  });
  walkView.addEventListener('click', () => setView('walk'));
  overheadView.addEventListener('click', () => setView('overhead'));
  lock.addEventListener('change', requestFrame);

  // PointerLockControls dispatches its events around the native state change.
  document.addEventListener('pointerlockchange', () => {
    keys.clear();
    updateControls();
    if (currentView === 'walk' && !lock.isLocked) start.focus();
  });
  document.addEventListener('pointerlockerror', () => {
    showStatus('Mouse capture is unavailable. Click Start walking to try again.');
  });
  window.addEventListener('keydown', event => {
    if (currentView !== 'walk' || !lock.isLocked) return;
    if (event.code === 'KeyF' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (!event.repeat) cycleSpeed();
      return;
    }
    if (!walkKeys.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
    requestFrame();
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => {
    keys.clear();
    previous = null;
    if (!document.hidden) requestFrame();
  });

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frame);
    if (lock.isLocked) lock.unlock();
    showStatus('The 3D view was interrupted. Reload the page to resume the walk.');
    for (const button of [start, reset, speed, walkView, overheadView]) button.disabled = true;
  });
  new ResizeObserver(resize).observe(worldElement);
  resize();
  showStatus();
  updateControls();
  for (const button of [start, reset, speed, walkView, overheadView]) button.disabled = false;

  function render(time) {
    frame = null;
    const moving = currentView === 'walk' && lock.isLocked && keys.size > 0;
    // Continuous frames only while something animates on a visible tab.
    const animating = clock.active && !document.hidden;
    const seconds = previous === null ? 0 : (time - previous) / 1000;
    const delta = Math.min(seconds, 0.05);
    previous = moving || animating ? time : null;
    if (animating) clock.advance(seconds);
    walking.getWorldDirection(heading);
    if (moving) {
      const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
      const sideways = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
      stride.set(heading.x, 0, heading.z).normalize();
      right.set(-stride.z, 0, stride.x);
      stride.multiplyScalar(forward).addScaledVector(right, sideways).normalize();
      const distance = 4 * multiplier * delta;
      movePlayer(walking.position, stride.x * distance, stride.z * distance, blocked);
    }
    drawMap(walking.position, heading);
    const isOverhead = currentView === 'overhead';
    boundary.visible = isOverhead;
    scene.fog.near = isOverhead ? 280 : 120;
    if (composer && !isOverhead) composer.render();
    else renderer.render(scene, isOverhead ? overhead : walking);
    if (moving || animating) requestFrame();
  }
}

initialize().catch(error => {
  showStatus(error.message);
  report(startupStage);
});
