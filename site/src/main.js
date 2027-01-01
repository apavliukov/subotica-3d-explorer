import { addDaylight } from './render/daylight.js';
import { addSnow } from './render/snow.js';
import { createSnowControls, SNOWFALL_KEY } from './ui/snow-controls.js';
import { createCloudMotion } from './render/clouds.js';
import { installMonitor } from './monitor.js';
import { Euler, Frustum, Matrix4, Mesh, OrthographicCamera, Vector3 } from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import {
    createCollisionCheck,
    createWorld,
    loadWinterFair,
    EYE_HEIGHT,
    movePlayer,
    studyOutline,
} from './world.js';
import { element } from './ui/element.js';
import { setText, startLanguage, t } from './ui/i18n.js';
import { createPhotoMode } from './ui/photo-mode.js';
import { createPlaceSigns, hitsSign, signTarget } from './environment/place-sign.js';
import { createLightTransition } from './ui/light-transition.js';
import { createLanguageMenu } from './ui/language-menu.js';
import { SERBIA } from './ui/flags.js';
import { createMapPlaces } from './ui/map-places.js';
import { createMinimap } from './ui/minimap.js';
import { createSeason } from './environment/season.js';
import { createSeasonalObstacles, stepAside } from './environment/seasonal-obstacles.js';
import { addFoodKiosks } from './environment/food-kiosks.js';
import { addParkedCars } from './environment/parked-cars.js';
import { createFurnitureCollisionCheck } from './environment/street-furniture.js';
import {
    nextSeason,
    nextTime,
    readSettings,
    resolvePresets,
    settingsSearch,
} from './ui/presets.js';
import { createSettingsPanel } from './ui/settings-panel.js';
import { createAnimationClock } from './render/animation-clock.js';
import {
    createCameraFlight,
    createFlightPath,
    createHorizon,
    fogAt,
} from './render/camera-flight.js';
import { WEDDING_BAND, createSoundscape } from './environment/soundscape.js';
import { createBandTurns } from './finds/band-turns.js';
import { eventsRun } from './environment/square-events.js';
import { waterInView, waterTime } from './environment/water.js';
import { createWalkCamera, createWalkRenderer, OPENING_TARGET } from './render/walk-view.js';
import { createRenderScale, effectsRatio, frameRatios } from './render/render-scale.js';
import { createTouchControls, lookAngles } from './ui/touch-controls.js';
import { createGamepadControls, turnAngles } from './ui/gamepad-controls.js';
import { createLazyModels } from './render/lazy-models.js';
import { drawEverything } from './render/warm-up.js';
import skyVolumeUrl from 'virtual:sky-volume';
import { keepView } from './dev/keep-view.js';

/** @import { createPerfOverlay } from './ui/perf-overlay.js' */
/** @import { addSkyShading } from './render/sky-shading.js' */
/** @import { createWalkComposer } from './render/postprocessing.js' */
/** @import { StringKey } from './ui/strings.js' */

const report =
    import.meta.env.PROD && location.hostname === 'subotica.pavliukov.com'
        ? installMonitor(window, import.meta.url)
        : () => {};
let startupStage = 'scene';
// A dynamic import keeps the notice and its styles out of production builds.
if (import.meta.env.DEV) import('./dev/scene-notice.js');

const worldElement = element('#world');
const map = element('#map');
/** @type {HTMLButtonElement} */
const start = element('#start');
/** @type {HTMLButtonElement} */
const intro = element('#intro');
/** @type {HTMLFieldSetElement} */
const welcomeLook = element('#welcome-look');
/** @type {HTMLButtonElement} */
const reset = element('#reset');
/** @type {HTMLButtonElement} */
const speed = element('#speed');
const speedPace = element('#speed-pace');
const paces = [element('#pace'), element('#gamepad-pace'), speedPace];
const walkHelp = element('#walk-help');
const gamepadHelp = element('#gamepad-help');
const overheadHelp = element('#overhead-help');
const closeMapKey = element('#close-map-key');
const mapMarker = element('#map-marker');
const reticle = element('#reticle');
const status = element('#status');
const welcome = element('#welcome');
const controls = element('.controls');
const legend = element('#legend');
const legendToggle = element('#legend-toggle');
const touchButtons = element('.touch-buttons');
const pause = element('#pause');
const touchHelp = element('#touch-help');
const minimap = element('#minimap');
/** @type {HTMLButtonElement} */
const mapToggle = element('#map-toggle');
const fullscreenToggle = element('#fullscreen-toggle');
const viewport = element('.viewport');
const settingsToggle = element('#settings-toggle');
const tools = element('.tools');
const toolMenu = element('#tool-menu');
const signHint = element('#sign-hint');
/** @type {HTMLDialogElement} */
const placeCard = element('#place-card');
/** @type {HTMLButtonElement} */
const photoToggle = element('#photo-toggle');
const menuToggle = element('#menu-toggle');
const settingsPanel = element('#settings');
/** @type {HTMLButtonElement} */
const lookToggle = element('#look-toggle');
const lookPanel = element('#look');
const flightOverlay = element('#flight');
// The arrows walk too: the Desktop layout of a Steam Deck has no letter keys.
const WALK_KEYS = {
    KeyW: 'forward',
    KeyS: 'back',
    KeyA: 'left',
    KeyD: 'right',
    ArrowUp: 'forward',
    ArrowDown: 'back',
    ArrowLeft: 'left',
    ArrowRight: 'right',
};
// Caps Lock walks fast, as a toggle rather than a held key.
const FAST = 4;
// Phones and tablets have no pointer lock: their walk runs on touch
// controls and a pause button, and the page becomes a full-window app.
const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
document.documentElement.classList.toggle('touch', touch);
let presets = resolvePresets(readSettings(location.search));
document.documentElement.classList.toggle('cinema', presets.cinema);
minimap.hidden = !presets.map;

startLanguage();
createLanguageMenu();

// The controls stand on the welcome card from the start, disabled, so it keeps
// its layout while the scene loads. initialize() connects them to the scene.
/** @type {(settings: ReturnType<typeof readSettings>) => void} */
let onSettings = () => {};
const panel = createSettingsPanel(
    settingsToggle,
    settingsPanel,
    readSettings(location.search),
    (settings) => onSettings(settings),
);

/** @param {StringKey} [key] */
function showStatus(key) {
    if (key) setText(status, key);
    status.hidden = !key;
}

async function initialize() {
    const response = await fetch(
        new URL(`${import.meta.env.BASE_URL}scene.json`, document.baseURI),
    );
    if (!response.ok) throw new Error(`${t('sceneMissing')} (HTTP ${response.status}).`);
    const data = await response.json();
    if (data.schema_version !== 3 || data.units !== 'm' || data.axes?.join(',') !== 'east,south') {
        throw new Error(t('sceneUnsupported'));
    }

    startupStage = 'initialize';
    const [west, north, east, south] = data.bounds;
    const [spawnX, spawnZ] = data.spawn;
    const drawMap = createMinimap(map, data);
    const walking = createWalkCamera();
    const overhead = new OrthographicCamera(-1, 1, 1, -1, 0.1, 520);
    const centerX = (west + east) / 2;
    const centerZ = (north + south) / 2;
    overhead.position.set(centerX, 165, centerZ);
    overhead.up.set(0, 0, -1);
    overhead.lookAt(centerX, 0, centerZ);
    overhead.updateMatrixWorld();
    const mapPlaces = createMapPlaces(element('#map-places'), data.bounds);
    const mapPoint = new Vector3();
    const heading = new Vector3();

    function resetWalk() {
        walking.position.set(spawnX, EYE_HEIGHT, spawnZ);
        walking.lookAt(...OPENING_TARGET);
        walking.getWorldDirection(heading);
    }

    resetWalk();
    drawMap(walking.position, heading);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) {
        report('webgl-unavailable');
        // The card stays, because its text says what the place is. Search
        // engines see this branch: Googlebot renders pages without WebGL.
        welcomeLook.hidden = true;
        element('.welcome .actions').replaceChildren(status);
        showStatus('needsWebgl');
        return;
    }

    canvas.addEventListener('webglcontextlost', () => report('webgl-lost'));
    // Fetch the optional module while the static scene is being built.
    const squareModule =
        new URLSearchParams(location.search).get('life') !== '0'
            ? import('./environment/living-square.js').catch((error) => {
                  console.warn(
                      'Living square unavailable, continuing with the static walk.',
                      error,
                  );
                  return null;
              })
            : null;
    const winterLights = import('./environment/winter-lights.js').catch((error) => {
        console.warn('Winter decorations unavailable, continuing without.', error);
        return null;
    });
    const decorations = import('./environment/winter-decorations.js').catch((error) => {
        console.warn('Winter decorations unavailable.', error);
    });
    const renderer = createWalkRenderer(canvas, context);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, presets.maxPixelRatio));
    // Count every pass of a frame, postprocessing included; render() resets.
    renderer.info.autoReset = false;
    worldElement.append(canvas);
    /** @type {ReturnType<typeof createPerfOverlay> | undefined} */
    let perf;
    async function updateOverlay() {
        if (presets.perf && !perf) {
            const overlay = await import('./ui/perf-overlay.js').catch((error) => {
                console.warn('Performance overlay unavailable.', error);
            });
            if (!overlay) return;
            perf ??= overlay.createPerfOverlay(worldElement.parentElement);
        }
        perf?.setEnabled(presets.perf);
    }
    await updateOverlay();
    // Decode the state flag alongside the welcome card’s City Hall shield.
    const stateFlag = new Image();
    stateFlag.src = SERBIA;
    const decodedFlag = stateFlag.decode().then(
        () => stateFlag,
        () => undefined,
    );
    const arms = /** @type {HTMLImageElement} */ (element('img.arms'));
    /** @type {((date: Date) => void) | undefined} */
    let updateHands;
    const cityArms = await arms.decode().then(
        () => arms,
        () => undefined,
    );
    // Everything seasonal subscribes to this one state, see season.js.
    const season = createSeason(presets.season);
    const obstacles = createSeasonalObstacles();
    const scene = createWorld(
        data,
        cityArms,
        (update) => {
            updateHands = update;
        },
        season,
        obstacles,
        (await decorations)?.addWinterDecorations,
    );
    // Before the light and the snow, which prepare the scene once.
    (await winterLights)?.addWinterLights(scene, season);
    // Keep the poster still through welcome redraws, including the full-resolution frame.
    let onPoster = Boolean(document.documentElement.dataset.poster);
    const query = new URLSearchParams(location.search);
    const setTime = addDaylight(scene, presets.time, renderer, {
        phase: query.get('moon') ?? '',
        clouds: query.get('clouds'),
        onPoster: () => onPoster,
    });
    /** @type {Awaited<ReturnType<typeof createWalkComposer>> | null} */
    let composer = null;
    // The ratio the scene is drawn at. The canvas can be sharper: frameRatios().
    let sceneRatio = renderer.getPixelRatio();
    let composerEffects = 'none';
    let composerBuild = 0;
    let effectsReady = Promise.resolve();
    // The next frame draws the whole scene to upload and compile everything.
    let warmUp = true;
    const modelAdded = () => {
        setTime.refreshShadows();
        requestFrame();
    };
    const lazyModels = createLazyModels(scene, modelAdded);

    function disposeComposer(target) {
        if (!target) return;
        for (const pass of target.passes) pass.dispose();
        target.dispose();
    }

    // Rebuilds the effect chain when GTAO or bloom change. A later call wins
    // over one still loading its passes.
    async function applyEffects() {
        const { gtao, lens } = presets;
        const effects = `${gtao}:${lens}`;
        if (effects === composerEffects) return;
        composerEffects = effects;
        const build = ++composerBuild;
        /** @type {typeof composer} */
        let next = null;
        if ((gtao || lens) && renderer.extensions.has('EXT_color_buffer_float')) {
            try {
                const { createWalkComposer } = await import('./render/postprocessing.js');
                next = await createWalkComposer(renderer, scene, walking, { gtao, lens });
            } catch (error) {
                console.warn('Postprocessing unavailable, using direct rendering.', error);
            }
        }
        if (build !== composerBuild) {
            disposeComposer(next);
            return;
        }
        disposeComposer(composer);
        composer = next;
        // A new chain starts at the ratio of the canvas.
        sceneRatio = renderer.getPixelRatio();
        if (composer) composer.setSize(worldElement.clientWidth, worldElement.clientHeight);
        // Materials compile again for the effect chain's targets.
        warmUp = true;
        requestFrame();
    }

    /** @type {ReturnType<typeof addSkyShading> | null} */
    let setSkyShading = null;

    // The volume downloads the first time the shading is on.
    async function applySkyShading() {
        if (presets.sky && !setSkyShading) {
            const sky = await import('./render/sky-shading.js').catch((error) => {
                console.warn('Sky shading unavailable.', error);
            });
            if (!sky) return;
            const volume = await sky.loadSkyVolume(skyVolumeUrl);
            // A second switch during the download may have finished first.
            if (volume) setSkyShading ??= sky.addSkyShading(scene, volume);
        }
        if (setSkyShading?.(presets.sky)) warmUp = true;
    }

    const boundary = studyOutline(data.bounds);
    scene.add(boundary);
    const signs = createPlaceSigns();
    scene.add(signs);
    /** @type {import('./ui/places.js').Place | null} */
    let aimed = null;
    const outsideWalkable = createCollisionCheck(data);
    const kiosks = addFoodKiosks(scene, data, createFurnitureCollisionCheck(data));
    const hitsFurniture = addParkedCars(scene, data, kiosks.hits);
    kiosks.light(presets.time);
    const blocked = (x, z) =>
        outsideWalkable(x, z) ||
        hitsFurniture(x, z) ||
        hitsSign(x, z, data.player_radius_m) ||
        obstacles.hits(x, z, data.player_radius_m);
    if (blocked(spawnX, spawnZ)) throw new Error(t('startObstructed'));
    if (import.meta.env.DEV) keepView(walking, { blocked, flying: () => Boolean(flight) });
    const lock = new PointerLockControls(walking, canvas);
    // A walk without a captured pointer, on touch controls or a gamepad. It is
    // active from Start walking until a pause.
    let freeWalking = false;
    let photographing = false;
    const isPlaying = () => !placeCard.open && !photographing && (lock.isLocked || freeWalking);
    const look = new Euler(0, 0, 0, 'YXZ');
    function onLook(dx, dy, width) {
        look.setFromQuaternion(walking.quaternion);
        const angles = lookAngles(look.y, look.x, dx, dy, width);
        look.set(angles.pitch, angles.yaw, 0);
        walking.quaternion.setFromEuler(look);
        requestFrame();
    }
    const touchControls = createTouchControls(canvas, viewport, {
        onLook,
        onChange() {
            if (touchControls.stick.x || touchControls.stick.y) touchHelp.hidden = true;
            requestFrame();
        },
    });

    function setFreeWalking(value) {
        freeWalking = value;
        touchControls.setEnabled(value);
        document.documentElement.classList.toggle('free-walk', value);
        updateControls();
        requestFrame();
    }

    // The key list names the buttons of the device used last.
    let gamepadUsed = false;

    function setGamepadUsed(value) {
        if (gamepadUsed === value) return;
        gamepadUsed = value;
        document.documentElement.classList.toggle('gamepad', value);
        closeMapKey.textContent = value ? 'Y' : 'M';
        updateControls();
    }

    const gamepad = createGamepadControls({
        onPress(button) {
            // Disabled until the scene is ready and after a lost context.
            if (start.disabled || photographing) return;
            if (placeCard.open) {
                if (button === 'b') placeCard.close();
                return;
            }
            if (button === 'a' && !signHint.hidden && aimed) {
                readSign(aimed);
                return;
            }
            setGamepadUsed(true);
            // A gamepad press may not count as the gesture that audio needs;
            // then the sound waits for the first click, touch or key.
            if (navigator.userActivation?.hasBeenActive ?? true) sound.resume();
            if (flight) flight.skip();
            else pressGamepad(button);
        },
        onSprint(held) {
            if (isPlaying()) setFast(held);
        },
        onSticks() {
            if (start.disabled || currentView !== 'walk' || !isPlaying()) return;
            setGamepadUsed(true);
            requestFrame();
        },
        onDisconnect() {
            setGamepadUsed(false);
            if (freeWalking && !touch) pauseWalk();
        },
    });
    const keys = new Set();
    const stride = new Vector3();
    const right = new Vector3();
    let fast = false;
    // Caps Lock is held: other keys would still see its old state on X11.
    let capsDown = false;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);

    function setFast(value) {
        fast = value;
        for (const pace of paces) pace.textContent = fast ? `${FAST}×` : '1×';
    }

    // Animated features register here; P6.1+ read presets.time and presets.mute,
    // which the settings panel can change at any time.
    const clock = createAnimationClock();
    const moveClouds = createCloudMotion(clock);
    const life = squareModule
        ? (await squareModule)?.addLivingSquare(scene, clock, season, await decodedFlag, cityArms)
        : null;
    const finds = life
        ? await import('./finds/index.js')
              .then(({ createFinds }) => createFinds(scene, clock))
              .catch((error) => {
                  console.warn('Local finds unavailable.', error);
                  return null;
              })
        : null;
    touchHelp.classList.toggle('above-paving', Boolean(life));
    life?.light(presets.time);
    const snow = createSnowControls(scene, clock, addSnow(scene, renderer), requestFrame, touch);
    season.subscribe((name) => snow.setWinter(name === 'winter'));
    snow.setLight(presets.time);
    // Browsers allow audio only after a gesture, so the context is built on
    // the first click or key press with sound on. It plays only while the
    // player walks or the intro flies; the welcome card and a pause are silent.
    const sound = createSoundscape({
        muted: presets.mute,
        active: false,
        band: finds ? WEDDING_BAND : null,
        water: false,
    });
    season.subscribe((name) => sound.setWater(name !== 'winter'));
    for (const type of ['pointerdown', 'keydown']) {
        window.addEventListener(type, () => sound.resume(), { capture: true });
    }
    // Water moves only while the player walks or the intro flies, and a
    // fountain is near and in view. The welcome card, a pause and the overhead
    // view keep a still frame, so the walk renders on demand everywhere else.
    const water = {
        update: (elapsed) => {
            waterTime.value = elapsed;
        },
    };
    const view = new Frustum();
    const viewMatrix = new Matrix4();
    /** @type {(() => void) | null} */
    let stopWater = null;

    function updateView() {
        walking.updateMatrixWorld();
        view.setFromProjectionMatrix(
            viewMatrix.multiplyMatrices(walking.projectionMatrix, walking.matrixWorldInverse),
        );
    }
    function watchAnimation() {
        updateView();
        const playing = isPlaying() || Boolean(flight);
        if (playing) onPoster = false;
        // A new sky also needs some frames on the welcome card or a pause.
        moveClouds(currentView === 'walk' && !document.hidden && (playing || setTime.appearing()));
        snow.update(currentView === 'walk', playing && !document.hidden && !photographing);
        const shown =
            currentView === 'walk' && playing && !document.hidden && waterInView(walking, view);
        if (shown && !stopWater) stopWater = clock.add(water);
        else if (!shown && stopWater) {
            stopWater();
            stopWater = null;
        }
    }
    let currentView = 'walk';
    /** @type {{ skip: () => void } | null} */
    let flight = null;
    // The hidden profiler, only with ?profile=1. Its automatic walk takes the
    // place of the flight, so the same guards apply.
    /** @type {ReturnType<typeof import('./profile/profiler.js').createProfiler> | null} */
    let profiler = null;
    /** @type {number | null} */
    let previous = null;
    /** @type {number | null} */
    let frame = null;
    let contextLost = false;
    let drawn = false;
    // The effects come last: they ask for a frame, and the code below must run
    // before it.
    await applySkyShading();
    await applyEffects();

    function requestFrame() {
        if (!contextLost && frame === null) frame = requestAnimationFrame(render);
    }
    const bandTurns = createBandTurns({ wake: requestFrame });

    let viewWidth = 0;
    let viewHeight = 0;
    function resize() {
        const { clientWidth: width, clientHeight: height } = worldElement;
        viewWidth = width;
        viewHeight = height;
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
        mapPlaces.place(overhead);
        requestFrame();
    }

    let walked = false;

    // The welcome card waits in the centre until the walk starts and returns
    // on pause with a Continue button. The key list stays until H hides it.
    function updateControls() {
        if (contextLost) return;
        const isWalk = currentView === 'walk';
        const active = isWalk && isPlaying();
        if (active) walked = true;
        else signHint.hidden = true;
        photoToggle.disabled = !isWalk || Boolean(flight) || !drawn;
        // The big map is a glance during the walk, so the city stays audible.
        sound.setActive(isPlaying() || Boolean(flight));
        welcome.hidden = !isWalk || active || Boolean(flight) || placeCard.open;
        setText(start, walked ? 'continueWalking' : 'startWalking');
        walkHelp.hidden = !isWalk || gamepadUsed;
        gamepadHelp.hidden = !isWalk || !gamepadUsed;
        touchButtons.hidden = !isWalk;
        snow.show(isWalk);
        overheadHelp.hidden = isWalk;
        // The overhead view is a map already: the minimap leaves and returns
        // with the street view, unless the visitor hid it.
        minimap.hidden = !isWalk || !presets.map;
        mapMarker.toggleAttribute('hidden', isWalk);
        mapPlaces.root.hidden = isWalk;
        mapToggle.setAttribute('aria-pressed', String(!isWalk));
        reticle.hidden = !active;
        pause.hidden = !freeWalking || !isWalk;
        if (!freeWalking || !isWalk) touchHelp.hidden = true;
    }

    // The overhead map opens over the walk without ending it: the pointer stays
    // captured and the player stands still until the map closes.
    function setView(view) {
        flight?.skip();
        lightTransition.clear();
        currentView = view;
        lock.enabled = view === 'walk';
        touchControls.setEnabled(freeWalking && view === 'walk');
        keys.clear();
        showStatus();
        updateControls();
        requestFrame();
    }

    function drawScene() {
        if (composer && currentView === 'walk') composer.render();
        else renderer.render(scene, currentView === 'walk' ? walking : overhead);
    }
    const lightTransition = createLightTransition(worldElement, canvas, drawScene);

    function applySettings(settings, justDrawn = false) {
        const previousRatio = presets.maxPixelRatio;
        const previousTime = presets.time;
        const changingLight = settings.time !== previousTime;
        const changingSeason = settings.season !== presets.season;
        if (
            (changingLight || changingSeason) &&
            currentView === 'walk' &&
            drawn &&
            !contextLost &&
            !profiler &&
            !flight
        )
            lightTransition.capture(justDrawn);
        presets = resolvePresets(settings);
        if (changingLight) onPoster = false;
        setTime(presets.time);
        kiosks.light(presets.time);
        life?.light(presets.time);
        snow.setLight(presets.time);
        if (changingSeason) {
            season.set(presets.season);
            // Something of the new season may stand where the visitor does.
            if (!flight) stepAside(walking.position, blocked);
            setTime.refreshShadows();
        }
        // A season reuses the programs prepared for this light.
        if (changingLight) warmUp = true;
        applySkyShading().then(requestFrame);
        requestFrame();
        history.replaceState(
            history.state,
            '',
            `${location.pathname}${settingsSearch(settings, location.search)}${location.hash}`,
        );
        document.documentElement.classList.toggle('cinema', presets.cinema);
        if (presets.maxPixelRatio !== previousRatio) {
            useRatio(fullRatio());
            resize();
        }
        effectsReady = applyEffects();
        if (changingLight || changingSeason)
            lightTransition.afterEffects(effectsReady, requestFrame);
        updateOverlay();
        updateControls();
        sound.setMuted(presets.mute);
        if (!presets.mute) sound.resume();
    }

    // Full screen shows only the 3D view and its overlays, without effects.
    // Cinema (?cinema=1) stays a separate link-only preset.
    function toggleFullscreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        // On a touch screen the page is already laid out as one full window.
        else (touch ? document.documentElement : viewport).requestFullscreen?.().catch(() => {});
    }

    async function beginWalk() {
        if (flight) {
            flight.skip();
            return;
        }
        // A click during a gamepad walk captures the mouse as well.
        if (currentView !== 'walk' || lock.isLocked || (touch && freeWalking)) return;
        panel.close();
        showStatus();
        if (touch) {
            if (!walked) touchHelp.hidden = false;
            setFreeWalking(true);
            return;
        }
        try {
            await canvas.requestPointerLock();
        } catch {
            showStatus('noMouseCapture');
        }
    }

    // A gamepad press cannot capture the pointer, and the sticks do not need it.
    function beginGamepadWalk() {
        if (currentView !== 'walk' || isPlaying()) return;
        panel.close();
        showStatus();
        setFreeWalking(true);
    }

    function pauseWalk() {
        // The rest follows on pointerlockchange.
        if (lock.isLocked) {
            lock.unlock();
            return;
        }
        if (!freeWalking) return;
        setFreeWalking(false);
        if (currentView !== 'walk') setView('walk');
        start.focus();
    }

    // During a walk the next frame already draws the old season. Copy it
    // before presentation instead of drawing the same view twice for the fade.
    /** @type {ReturnType<typeof readSettings> | undefined} */
    let pendingSeason;
    onSettings = (settings) => {
        if (frame !== null && isPlaying() && settings.season !== presets.season) {
            pendingSeason = settings;
            return;
        }
        pendingSeason = undefined;
        applySettings(settings);
    };

    const photo = createPhotoMode({
        viewport,
        canvas,
        camera: walking,
        look: onLook,
        redraw: requestFrame,
        async prepare() {
            // A slow download may not hold the picture back for long.
            await Promise.race([
                lazyModels.ready,
                new Promise((resolve) => setTimeout(resolve, 3000)),
            ]);
            await effectsReady;
            if (!photographing || contextLost) return;
            lightTransition.clear();
            useRatio(fullRatio());
            setTime.finishSky();
            drawScene();
        },
        onChange(active) {
            photographing = active;
            signs.visible = !active;
            keys.clear();
            previous = null;
            setMenuOpen(false);
            if (active) {
                if (lock.isLocked) lock.unlock();
                touchControls.setEnabled(false);
            } else {
                touchControls.setEnabled(freeWalking);
                syncClock();
                if (!freeWalking) start.focus();
            }
            updateControls();
            requestFrame();
        },
    });
    function openPhoto() {
        if (!contextLost && !photoToggle.disabled) photo.open();
    }
    photoToggle.addEventListener('click', openPhoto);

    // The round tools stay folded under the menu button until it opens them.
    // A press outside the tools and the settings panel folds them again.
    function setMenuOpen(open) {
        toolMenu.hidden = !open;
        menuToggle.setAttribute('aria-expanded', String(open));
        if (!open) panel.close();
    }
    menuToggle.addEventListener('click', () => setMenuOpen(toolMenu.hidden));
    document.addEventListener('pointerdown', (event) => {
        if (
            !toolMenu.hidden &&
            !tools.contains(/** @type {Node} */ (event.target)) &&
            !settingsPanel.contains(/** @type {Node} */ (event.target)) &&
            !lookPanel.contains(/** @type {Node} */ (event.target))
        ) {
            setMenuOpen(false);
        }
    });
    tools.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || toolMenu.hidden) return;
        event.stopPropagation();
        setMenuOpen(false);
        menuToggle.focus();
    });
    speed.addEventListener('click', () => setFast(!fast));
    pause.addEventListener('click', pauseWalk);
    start.addEventListener('click', beginWalk);
    /** @param {import('./ui/places.js').Place} place */
    function readSign(place) {
        setText(element('#place-name'), place.name);
        setText(element('#place-story'), place.note);
        element('#place-source').setAttribute('href', place.source);
        touchHelp.hidden = true;
        placeCard.showModal();
        keys.clear();
        if (lock.isLocked) lock.unlock();
        touchControls.setEnabled(false);
        updateControls();
        requestFrame();
    }
    element('#place-close').addEventListener('click', () => {
        placeCard.close();
        if (!freeWalking) beginWalk();
    });
    placeCard.addEventListener('close', () => {
        touchControls.setEnabled(freeWalking);
        updateControls();
        requestFrame();
    });
    canvas.addEventListener('click', (event) => {
        if (photographing) return;
        if (currentView === 'walk' && isPlaying() && !flight && !presets.cinema) {
            const rect = canvas.getBoundingClientRect();
            const hint = signHint.getBoundingClientRect();
            // The hint lets touches through, so a thumb can still walk or look
            // from there. A tap on it opens the sign the visitor aims at.
            const onHint =
                event.clientX >= hint.left &&
                event.clientX <= hint.right &&
                event.clientY >= hint.top &&
                event.clientY <= hint.bottom;
            const place =
                lock.isLocked || onHint
                    ? !signHint.hidden && aimed
                    : signTarget(
                          walking,
                          rect.width,
                          rect.height,
                          event.clientX - rect.left,
                          event.clientY - rect.top,
                      );
            if (place) {
                readSign(place);
                return;
            }
        }
        // A tap on the touch screen of a Steam Deck is not a mouse to capture.
        if (freeWalking && /** @type {PointerEvent} */ (event).pointerType === 'touch') return;
        beginWalk();
    });
    function resetView() {
        resetWalk();
        life?.reset();
        requestFrame();
    }

    function toggleLegend() {
        const shown = legend.hidden;
        legend.hidden = !shown;
        legendToggle.setAttribute('aria-pressed', String(shown));
    }

    function toggleMap() {
        if (contextLost) return;
        setView(currentView === 'walk' ? 'overhead' : 'walk');
        // On a touch screen the open tools would cover the map's names.
        if (touch && currentView === 'overhead' && !toolMenu.hidden) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    }

    function toggleMinimap() {
        if (currentView === 'walk') panel.set('map', !presets.map);
    }

    // Keys that work both on the welcome card and while walking.
    const toggleKeys = {
        [`Key${SNOWFALL_KEY}`]: snow.toggle,
        KeyC: openPhoto,
        KeyR: resetView,
        KeyM: toggleMap,
        KeyN: toggleMinimap,
        KeyT: () => panel.set('time', nextTime(presets.time)),
        KeyG: () => panel.set('season', nextSeason(presets.season)),
        KeyV: () => panel.set('mute', !presets.mute),
        KeyH: toggleLegend,
        KeyF: toggleFullscreen,
        KeyP: () => panel.set('perf', !presets.perf),
    };

    // What the gamepad can move through: an open panel, or else the welcome card.
    function gamepadMenu() {
        if (!settingsPanel.hidden) return settingsPanel;
        if (!lookPanel.hidden) return lookPanel;
        return welcome.hidden ? null : welcome;
    }

    /** @param {HTMLElement} menu */
    function menuControls(menu) {
        /** @type {NodeListOf<HTMLElement>} */
        const all = menu.querySelectorAll('button:enabled, input:enabled');
        return [...all].filter((control) => control.getClientRects().length > 0);
    }

    function moveFocus(step) {
        const menu = gamepadMenu();
        if (!menu) return;
        const items = menuControls(menu);
        const at = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
        // From outside the menu the first step lands on its near end.
        const next = at < 0 ? (step > 0 ? 0 : -1) : (at + step) % items.length;
        items.at(next)?.focus();
    }

    function pressFocused() {
        const menu = gamepadMenu();
        const focused = /** @type {HTMLElement} */ (document.activeElement);
        if (menu && focused !== start && menuControls(menu).includes(focused)) focused.click();
        else if (!menu || menu === welcome) beginGamepadWalk();
    }

    function toggleSettings() {
        settingsToggle.click();
        if (!settingsPanel.hidden) menuControls(settingsPanel)[0]?.focus();
        else if (!welcome.hidden) start.focus();
    }

    // The gamepad's side of toggleKeys. Full screen is missing: browsers allow
    // it only after a click, a touch or a key.
    const gamepadButtons = {
        a: pressFocused,
        b() {
            if (!settingsPanel.hidden) toggleSettings();
            else if (!lookPanel.hidden) panel.close();
            else if (currentView !== 'walk') toggleMap();
        },
        x: toggleSettings,
        y: toggleMap,
        lb: toggleMinimap,
        rb: toggleKeys.KeyT,
        ls() {
            if (isPlaying()) setFast(!fast);
        },
        view: toggleLegend,
        menu() {
            if (isPlaying()) pauseWalk();
            else if (currentView === 'walk') beginGamepadWalk();
            else toggleMap();
        },
    };
    // The directional pad moves through an open menu; during the walk its
    // directions are buttons of their own.
    const menuSteps = { up: -1, left: -1, down: 1, right: 1 };
    const walkDirections = {
        up: toggleKeys.KeyV,
        down() {
            if (currentView === 'walk') resetView();
        },
        left: toggleKeys.KeyG,
        right: toggleKeys.KeyP,
    };

    function pressGamepad(button) {
        if (button in menuSteps && gamepadMenu()) moveFocus(menuSteps[button]);
        else (gamepadButtons[button] ?? walkDirections[button])?.();
    }

    reset.addEventListener('click', resetView);
    mapToggle.addEventListener('click', toggleMap);
    fullscreenToggle.hidden = !document.fullscreenEnabled;
    fullscreenToggle.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', () => {
        fullscreenToggle.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    });
    legendToggle.addEventListener('click', toggleLegend);
    lock.addEventListener('change', requestFrame);
    // A way out of a captured mouse without a keyboard. Chrome sends no
    // contextmenu while the pointer is captured.
    canvas.addEventListener('mousedown', (event) => {
        if (event.button === 2 && lock.isLocked) pauseWalk();
    });

    // PointerLockControls dispatches its events around the native state change.
    document.addEventListener('pointerlockchange', () => {
        keys.clear();
        // A captured pointer takes a gamepad walk over, so Escape ends it too.
        if (freeWalking) setFreeWalking(false);
        // Escape on the map releases the pointer: pause the walk below it.
        if (currentView !== 'walk' && !lock.isLocked && !contextLost) setView('walk');
        updateControls();
        if (life) requestFrame();
        if (!lock.isLocked && !photographing && !placeCard.open) start.focus();
    });
    document.addEventListener('pointerlockerror', () => {
        showStatus('noMouseCapture');
    });
    window.addEventListener('keydown', (event) => {
        if (placeCard.open) return;
        const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
        if (photo.active) {
            // Escape closes one layer at a time.
            if (event.key === 'Escape' && !lookPanel.hidden) panel.close();
            else if (
                event.key === 'Escape' ||
                (event.code === 'KeyC' && !event.repeat && !event.ctrlKey && !event.metaKey)
            )
                photo.close();
            else if ((event.code === 'KeyG' || event.code === 'KeyT') && plain && !event.repeat)
                toggleKeys[event.code]();
            return;
        }
        setGamepadUsed(false);
        if (flight) {
            if (!event.repeat) flight.skip();
            return;
        }
        const toggle = toggleKeys[event.code];
        if (
            toggle &&
            plain &&
            !event.repeat &&
            !(
                event.target instanceof Element &&
                event.target.closest('input:not([type=radio]), textarea, select')
            )
        ) {
            if (event.code !== 'KeyR' || currentView === 'walk') toggle();
            return;
        }
        // Without a captured pointer Escape reaches the page and closes the map.
        if (event.key === 'Escape' && currentView !== 'walk') {
            toggleMap();
            return;
        }
        if (event.key === 'Escape') {
            pauseWalk();
            return;
        }
        if (!lock.isLocked) return;
        // The folded menu hides the hotkey badges on the round tools. Tab opens it
        // during a pointer-locked walk; elsewhere Tab keeps moving the focus.
        if (event.code === 'Tab' && plain && !event.shiftKey) {
            event.preventDefault();
            if (!event.repeat) setMenuOpen(toolMenu.hidden);
            return;
        }
        if (event.code === 'CapsLock') {
            // X11 reports the lock state from before each event, so neither event
            // of the press that switches Caps Lock off sees it off. Count presses
            // instead. macOS sends one event per switch with the right state.
            if (mac) setFast(event.getModifierState('CapsLock'));
            else if (!event.repeat) {
                capsDown = true;
                setFast(!fast);
            }
            return;
        }
        // Other keys read the lock state itself, so the speed matches the
        // keyboard light even when Caps Lock was switched before the walk
        // started. Repeats are skipped: they carry the state of the first press.
        if (event.getModifierState && !event.repeat && !capsDown)
            setFast(event.getModifierState('CapsLock'));
        if (!(event.code in WALK_KEYS)) return;
        event.preventDefault();
        if (currentView !== 'walk') return;
        keys.add(event.code);
        requestFrame();
    });
    window.addEventListener('keyup', (event) => {
        keys.delete(event.code);
        if (event.code !== 'CapsLock') return;
        capsDown = false;
        if (mac && lock.isLocked) setFast(event.getModifierState('CapsLock'));
    });
    window.addEventListener('blur', () => {
        keys.clear();
        capsDown = false;
    });
    // A still walk needs one draw at the minute boundary, even with life disabled.
    let minuteTimer;
    function syncClock() {
        clearTimeout(minuteTimer);
        if (!updateHands || photographing || document.hidden || contextLost) return;
        const now = new Date();
        updateHands(now);
        minuteTimer = setTimeout(syncClock, 60000 - (now.getTime() % 60000));
        requestFrame();
    }
    syncClock();
    document.addEventListener('visibilitychange', () => {
        syncClock();
        keys.clear();
        previous = null;
        sound.setHidden(document.hidden);
        if (!document.hidden) requestFrame();
    });

    canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        contextLost = true;
        photo.close();
        placeCard.close();
        signHint.hidden = true;
        lightTransition.clear();
        if (frame !== null) cancelAnimationFrame(frame);
        if (lock.isLocked) lock.unlock();
        touchControls.setEnabled(false);
        pause.hidden = true;
        welcome.hidden = true;
        controls.hidden = true;
        showStatus('contextLost');
        for (const button of [start, intro, reset, speed, mapToggle]) button.disabled = true;
    });

    // The opening flight plays from Play intro on the welcome card, or on load
    // with ?intro=1 for presentations. The welcome card returns on landing.
    function startFlight() {
        if (flight || contextLost) return;
        if (currentView !== 'walk') setView('walk');
        panel.close();
        const path = createFlightPath([spawnX, EYE_HEIGHT, spawnZ], OPENING_TARGET);
        /** @type {(() => void) | null} */
        let removeFeature = null;
        life?.reset(path.duration);
        const horizon = createHorizon(scene.fog);
        scene.add(horizon);
        flight = createCameraFlight(walking, path, {
            onChime: () => sound.chime(),
            onEnd() {
                removeFeature?.();
                life?.reset();
                scene.remove(horizon);
                horizon.traverse((part) => {
                    if (!(part instanceof Mesh)) return;
                    part.geometry.dispose();
                    part.material.dispose();
                });
                flight = null;
                document.documentElement.classList.remove('flying');
                flightOverlay.classList.add('landing');
                setTimeout(() => {
                    if (!flight) flightOverlay.hidden = true;
                }, 1000);
                updateControls();
                if (!presets.cinema) start.focus();
                requestFrame();
            },
        });
        document.documentElement.classList.add('flying');
        flightOverlay.classList.remove('landing');
        // Re-showing the overlay after a style flush restarts the title card.
        flightOverlay.hidden = true;
        void flightOverlay.offsetWidth;
        flightOverlay.hidden = false;
        removeFeature = clock.add(flight);
        updateControls();
        requestFrame();
    }

    intro.addEventListener('click', startFlight);
    if (new URLSearchParams(location.search).get('intro') === '1') startFlight();
    new ResizeObserver(resize).observe(worldElement);
    resize();
    showStatus();
    updateControls();
    for (const control of [start, intro, welcomeLook, lookToggle, reset, speed, mapToggle])
        control.disabled = false;

    // Adaptive resolution while frames follow each other; a frame drawn this
    // long after the last one counts as a new run.
    const RUN_GAP = 250;
    // A still view gets one sharp frame this long after the last busy one.
    const SETTLE = 300;
    const scaler = createRenderScale();
    /** @type {number | null} */
    let lastDrawn = null;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let settle;

    function fullRatio() {
        return Math.min(window.devicePixelRatio, presets.maxPixelRatio);
    }

    // Frames in motion keep the effect chain inside its pixel limit; a still
    // view draws at the full ratio. Cinema is a link for strong GPUs.
    function motionRatio() {
        if (!composer || presets.cinema) return fullRatio();
        return effectsRatio(fullRatio(), worldElement.clientWidth, worldElement.clientHeight);
    }

    function useRatio(canvasRatio, ratio = canvasRatio) {
        if (canvasRatio !== renderer.getPixelRatio()) renderer.setPixelRatio(canvasRatio);
        if (ratio === sceneRatio) return;
        sceneRatio = ratio;
        composer?.setPixelRatio(ratio);
    }

    function placeMapMarker() {
        mapPoint.copy(walking.position).project(overhead);
        const x = ((mapPoint.x + 1) / 2) * worldElement.clientWidth;
        const y = ((1 - mapPoint.y) / 2) * worldElement.clientHeight;
        const angle = Math.atan2(heading.x, -heading.z);
        mapMarker.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
    }

    function render(time) {
        frame = null;
        profiler?.begin(time);
        const { stick } = touchControls;
        const { move, look: turn } = gamepad;
        const walks = currentView === 'walk' && isPlaying();
        const moving =
            walks && (keys.size > 0 || [stick.x, stick.y, move.x, move.y].some((axis) => axis));
        const turning = walks && (turn.x !== 0 || turn.y !== 0);
        watchAnimation();
        // Continuous frames only while something animates on a visible tab.
        const animating = !photographing && clock.active && !document.hidden;
        const continuous = previous !== null;
        const seconds = previous === null ? 0 : (time - previous) / 1000;
        const delta = Math.min(seconds, 0.05);
        previous = moving || turning || animating ? time : null;
        if (animating) clock.advance(seconds);
        if (turning) {
            look.setFromQuaternion(walking.quaternion);
            const angles = turnAngles(look.y, look.x, turn, delta);
            look.set(angles.pitch, angles.yaw, 0);
            walking.quaternion.setFromEuler(look);
        }
        walking.getWorldDirection(heading);
        let step = 0;
        if (moving) {
            const held = new Set([...keys].map((key) => WALK_KEYS[key]));
            // Keys walk at a full step; a stick sets a pace up to one.
            const forward =
                Number(held.has('forward')) - Number(held.has('back')) + stick.y + move.y;
            const sideways =
                Number(held.has('right')) - Number(held.has('left')) + stick.x + move.x;
            step = Math.min(Math.hypot(forward, sideways), 1);
            stride.set(heading.x, 0, heading.z).normalize();
            right.set(-stride.z, 0, stride.x);
            stride.multiplyScalar(forward).addScaledVector(right, sideways).normalize();
            const distance = 4 * (fast ? FAST : 1) * step * delta;
            movePlayer(walking.position, stride.x * distance, stride.z * distance, blocked);
        }
        sound.update(walking.position, heading, delta, moving ? (fast ? FAST : 1) * step : 0);
        // getWorldDirection above refreshes the camera matrices for projection.
        if (walks && !flight && !document.hidden && !presets.cinema) {
            const place = signTarget(walking, viewWidth, viewHeight);
            if (place && place !== aimed) setText(element('#sign-name'), place.name);
            aimed = place;
            if (signHint.hidden === Boolean(place)) signHint.hidden = !place;
        }
        const isOverhead = currentView === 'overhead';
        if (life && !photographing) {
            updateView();
            const exploring = (walks || placeCard.open) && !flight && !document.hidden;
            const band = bandTurns.at(
                performance.now() / 1000,
                exploring && eventsRun(presets.time),
                sound.bandTime(),
            );
            sound.setBand(band);
            finds?.show(isOverhead ? null : view, walking.position, {
                playing: exploring,
                delta,
                time: presets.time,
                band,
            });
            life.show(
                isOverhead ? null : view,
                (walks || Boolean(flight)) && !document.hidden,
                warmUp && !isOverhead,
                walks && !flight ? walking.position : null,
                walking.position,
            );
        }
        drawMap(walking.position, heading);
        boundary.visible = isOverhead;
        if (isOverhead) placeMapMarker();
        const fog = isOverhead ? { near: 280, far: 390 } : fogAt(walking.position.y);
        const sceneFog = /** @type {import('three').Fog} */ (scene.fog);
        sceneFog.near = fog.near;
        sceneFog.far = fog.far;
        // Mouse look and walking draw at the adaptive scale; the settle frame
        // after them draws at full resolution.
        const sinceDrawn = lastDrawn === null ? Infinity : time - lastDrawn;
        const recent = sinceDrawn < RUN_GAP;
        // The profiler's automatic walk compares builds and machines, so its
        // resolution does not adapt.
        const fixed = Boolean(profiler?.touring);
        if (recent && !fixed) scaler.frame(sinceDrawn / 1000);
        else scaler.restart();
        const busy = moving || turning || animating || recent;
        if (busy) {
            const chained = Boolean(composer) && !isOverhead;
            const ratios = frameRatios(motionRatio(), fixed ? 1 : scaler.scale, chained);
            useRatio(ratios.canvas, ratios.scene);
        } else useRatio(fullRatio());
        lastDrawn = time;
        clearTimeout(settle);
        if (busy) settle = setTimeout(requestFrame, SETTLE);
        renderer.info.reset();
        if (warmUp && !isOverhead) {
            warmUp = false;
            drawEverything(scene, drawScene);
            // Start the missing autumn program after presenting the warm-up frame.
            if (life)
                setTimeout(() => {
                    if (!contextLost)
                        life.prepareLeaves(renderer, walking, composer?.readBuffer ?? null);
                });
        } else {
            drawScene();
        }
        lightTransition.afterDraw();
        if (pendingSeason) {
            const next = pendingSeason;
            pendingSeason = undefined;
            applySettings(next, true);
        }
        if (!drawn) {
            drawn = true;
            photoToggle.disabled = isOverhead || Boolean(flight);
            // Fades the scene in over the loading poster (style.css).
            worldElement.classList.add('drawn');
            // The class tells photo-studio.mjs that nothing is missing any more.
            const fair = loadWinterFair(scene, season, obstacles, () => {
                if (!flight) stepAside(walking.position, blocked);
                modelAdded();
            });
            lazyModels.start(fair).then(() => worldElement.classList.add('complete'));
            setTimeout(() => {
                for (const poster of worldElement.querySelectorAll('.poster')) poster.remove();
            }, 1000);
        }
        if (perf?.enabled) {
            const reason = [
                moving && 'walking',
                turning && 'turning',
                stopWater && 'water',
                flight && 'flight',
            ]
                .filter(Boolean)
                .join(', ');
            const { calls, triangles } = renderer.info.render;
            perf.frame(time / 1000, continuous, {
                calls,
                triangles,
                reason,
                scale: sceneRatio / fullRatio(),
            });
        }
        profiler?.end({
            interval: continuous ? seconds * 1000 : null,
            stage: isOverhead ? 'map' : flight ? 'flight' : moving ? 'walking' : 'standing',
            scale: sceneRatio / fullRatio(),
            width: Math.floor(viewWidth * sceneRatio),
            height: Math.floor(viewHeight * sceneRatio),
        });
        if (
            moving ||
            turning ||
            animating ||
            (life && !photographing && clock.active && !document.hidden) ||
            // A photo keeps the walk still, but a new sky must still appear.
            (photographing && setTime.appearing() && !document.hidden)
        )
            requestFrame();
    }

    // Last, because the first frame may draw while the profiler loads.
    if (new URLSearchParams(location.search).get('profile') === '1') {
        const { createProfiler } = await import('./profile/profiler.js');
        profiler = createProfiler({
            bundle: import.meta.url,
            viewport,
            renderer,
            camera: walking,
            clock,
            settings: () => {
                const { time, gtao, lens, maxPixelRatio } = presets;
                return { time, gtao, lens, maxPixelRatio };
            },
            async prepare(time) {
                panel.set('time', time);
                await effectsReady;
                await lazyModels.ready;
            },
            busy: () =>
                Boolean(flight) ||
                photographing ||
                isPlaying() ||
                currentView !== 'walk' ||
                contextLost,
            setTour(tour) {
                flight = tour;
                panel.close();
                updateControls();
                requestFrame();
            },
        });
    }
}

initialize().catch((error) => {
    welcome.hidden = true;
    delete status.dataset.i18n;
    status.textContent = error.message;
    status.hidden = false;
    report(startupStage);
});
