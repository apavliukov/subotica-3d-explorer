// Walking with a gamepad: a Steam Deck or any controller the browser reports
// with the standard mapping. Others order their axes differently, and a
// trigger read as a stick would walk by itself, so they are left out.
//
// The Gamepad API has no events for sticks and buttons, so they are read once
// per display frame, and only while a gamepad is connected. Reading draws
// nothing: the idle walk still renders on demand.
import { MAX_PITCH, stickVector } from './touch-controls.js';

// Names of the standard buttons by index, after the Xbox layout.
const BUTTONS = [
    ...['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt'],
    ...['view', 'menu', 'ls', 'rs', 'up', 'down', 'left', 'right'],
];
// A trigger counts as pressed from this part of its travel.
const TRIGGER = 0.3;
// Turning speed at full deflection, in radians per second.
export const TURN_SPEED = 2.6;
export const TILT_SPEED = 1.6;

/** @typedef {{ x: number, y: number }} Stick x to the right, y forward or up. */
/** @typedef {Pick<Gamepad, 'mapping' | 'axes'> & { buttons: readonly Pick<GamepadButton, 'pressed' | 'value'>[] }} PadState */

/**
 * The input of all gamepads together: the most deflected sticks and every
 * held button.
 * @param {readonly PadState[]} pads
 */
export function readPads(pads) {
    /** @type {Stick} */
    let move = { x: 0, y: 0 };
    /** @type {Stick} */
    let look = { x: 0, y: 0 };
    /** @type {Set<string>} */
    const held = new Set();
    const further = (a, b) => (Math.hypot(b.x, b.y) > Math.hypot(a.x, a.y) ? b : a);
    for (const { axes, buttons } of pads) {
        move = further(move, stickVector(axes[0] ?? 0, axes[1] ?? 0, 1));
        look = further(look, stickVector(axes[2] ?? 0, axes[3] ?? 0, 1));
        BUTTONS.forEach((name, i) => {
            const button = buttons[i];
            const trigger = name === 'lt' || name === 'rt';
            if (trigger ? button?.value > TRIGGER : button?.pressed) held.add(name);
        });
    }
    return { move, look, held };
}

/**
 * Yaw and pitch after the look stick is held for `seconds`. The speed grows
 * with the square of the deflection, so small corrections stay precise.
 * @param {number} yaw
 * @param {number} pitch
 * @param {Stick} look
 * @param {number} seconds
 */
export function turnAngles(yaw, pitch, look, seconds) {
    const reach = Math.hypot(look.x, look.y) * seconds;
    const turned = pitch + look.y * reach * TILT_SPEED;
    return {
        yaw: yaw - look.x * reach * TURN_SPEED,
        pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, turned)),
    };
}

/**
 * Reads the gamepads while any is connected.
 * @param {object} handlers
 * @param {(button: string) => void} handlers.onPress A button went down.
 * @param {(held: boolean) => void} handlers.onSprint A trigger went down or up.
 * @param {() => void} handlers.onSticks Every frame a stick is off centre.
 * @param {() => void} handlers.onDisconnect The last gamepad is gone.
 */
export function createGamepadControls({ onPress, onSprint, onSticks, onDisconnect }) {
    /** @type {Stick} */
    const move = { x: 0, y: 0 };
    /** @type {Stick} */
    const look = { x: 0, y: 0 };
    /** @type {Set<string>} */
    let before = new Set();
    let sprint = false;
    let polling = false;

    function poll() {
        const pads = navigator.getGamepads().filter((pad) => pad?.mapping === 'standard');
        const input = readPads(/** @type {Gamepad[]} */ (pads));
        // Browsers report gamepads to a visible window without focus as well.
        const focused = document.hasFocus();
        const centred = { x: 0, y: 0 };
        Object.assign(move, focused ? input.move : centred);
        Object.assign(look, focused ? input.look : centred);
        const pressed = [...input.held].filter((name) => focused && !before.has(name));
        before = input.held;
        const trigger = focused && (input.held.has('lt') || input.held.has('rt'));
        polling = pads.length > 0;
        if (polling) requestAnimationFrame(poll);

        for (const name of pressed) onPress(name);
        if (trigger !== sprint) {
            sprint = trigger;
            onSprint(sprint);
        }
        if (move.x || move.y || look.x || look.y) onSticks();
        if (!polling) onDisconnect();
    }

    // Browsers report a gamepad only after its first button press.
    window.addEventListener('gamepadconnected', ({ gamepad }) => {
        if (polling || gamepad.mapping !== 'standard') return;
        polling = true;
        requestAnimationFrame(poll);
    });

    return { move, look };
}
