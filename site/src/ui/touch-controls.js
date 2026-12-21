// Touch walking for phones and tablets, where pointer lock does not exist.
//
// A finger that lands on the left half of the view starts a floating
// joystick: the touch point is its centre and the drag sets direction and
// pace. A finger on the right half drags the view to look around. Both
// work at once, one per thumb.

// Drag distance in CSS pixels for a full step.
export const STICK_RADIUS = 56;
// Fraction of the radius that does not move the player, so a resting
// thumb does not drift.
export const DEAD_ZONE = 0.15;
// Looking up or down stops just short of straight up and down.
export const MAX_PITCH = Math.PI / 2 - 0.05;
// A drag across the whole view width turns the head by this much.
export const TURN_PER_WIDTH = Math.PI;

// Joystick offset in pixels → { x, y } in the unit disc: x to the right,
// y forward. Inside the dead zone it is zero; past it the pace rises from
// zero again, so slow walking stays reachable.
export function stickVector(dx, dy, radius = STICK_RADIUS) {
    const distance = Math.hypot(dx, dy);
    const reach = Math.min(distance / radius, 1);
    if (reach <= DEAD_ZONE) return { x: 0, y: 0 };
    const pace = (reach - DEAD_ZONE) / (1 - DEAD_ZONE);
    return { x: (dx / distance) * pace, y: (-dy / distance) * pace };
}

// Yaw and pitch after a look drag of (dx, dy) pixels over a view `width`
// pixels wide. Dragging right turns right, dragging up looks up.
export function lookAngles(yaw, pitch, dx, dy, width) {
    const perPixel = TURN_PER_WIDTH / Math.max(width, 1);
    return {
        yaw: yaw - dx * perPixel,
        pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch - dy * perPixel)),
    };
}

// Wires touch input on `element`. `onLook(dx, dy, width)` receives each
// look drag; `onChange()` runs whenever the stick moves. The joystick is
// drawn in `layer`, a positioned parent of the element.
export function createTouchControls(element, layer, { onLook, onChange }) {
    const base = document.createElement('div');
    base.className = 'stick';
    base.hidden = true;
    const knob = document.createElement('div');
    knob.className = 'stick-knob';
    base.append(knob);
    layer.append(base);

    const stick = { x: 0, y: 0 };
    let enabled = false;
    /** @type {{ id: number, x: number, y: number } | null} */
    let walker = null;
    const lookers = new Map();

    function moveStick(centre, event) {
        const dx = event.clientX - centre.x;
        const dy = event.clientY - centre.y;
        Object.assign(stick, stickVector(dx, dy));
        const reach = Math.min(Math.hypot(dx, dy), STICK_RADIUS);
        const angle = Math.atan2(dy, dx);
        knob.style.transform = `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px)`;
        onChange();
    }

    function release(event) {
        if (walker?.id === event.pointerId) {
            walker = null;
            stick.x = 0;
            stick.y = 0;
            base.hidden = true;
            onChange();
        }
        lookers.delete(event.pointerId);
    }

    element.addEventListener('pointerdown', (event) => {
        if (!enabled || event.pointerType === 'mouse') return;
        const box = element.getBoundingClientRect();
        element.setPointerCapture(event.pointerId);
        if (!walker && event.clientX - box.left < box.width / 2) {
            walker = { id: event.pointerId, x: event.clientX, y: event.clientY };
            base.style.left = `${event.clientX - layer.getBoundingClientRect().left}px`;
            base.style.top = `${event.clientY - layer.getBoundingClientRect().top}px`;
            knob.style.transform = '';
            base.hidden = false;
            return;
        }
        lookers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });
    element.addEventListener('pointermove', (event) => {
        if (walker?.id === event.pointerId) {
            moveStick(walker, event);
            return;
        }
        const last = lookers.get(event.pointerId);
        if (!last) return;
        onLook(event.clientX - last.x, event.clientY - last.y, element.clientWidth);
        last.x = event.clientX;
        last.y = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        element.addEventListener(type, release);
    }

    return {
        stick,
        get enabled() {
            return enabled;
        },
        // Off clears any stick in use, so a pause never leaves the player walking.
        setEnabled(value) {
            enabled = value;
            if (value) return;
            if (walker) release({ pointerId: walker.id });
            lookers.clear();
        },
    };
}
