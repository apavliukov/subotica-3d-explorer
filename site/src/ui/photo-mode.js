import { context2d } from '../kit/canvas-context.js';
import { element } from './element.js';
import { t } from './i18n.js';
import { READY_TIMES } from './presets.js';

function download(canvas) {
    const print = document.createElement('canvas');
    print.width = canvas.width;
    print.height = canvas.height;
    const ctx = context2d(print);
    ctx.drawImage(canvas, 0, 0);
    const size = Math.max(12, Math.round(print.width / 85));
    const credit = 'subotica.pavliukov.com  ·  © OpenStreetMap contributors';
    ctx.font = `${size}px system-ui, sans-serif`;
    const width = Math.min(print.width, ctx.measureText(credit).width + 2 * size);
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(print.width - width, print.height - 2.2 * size, width, 2.2 * size);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'right';
    ctx.fillText(credit, print.width - size, print.height - 0.75 * size, width - 2 * size);
    return new Promise((resolve, reject) => {
        print.toBlob((blob) => {
            if (!blob) return reject();
            const link = document.createElement('a');
            link.download = 'subotica.png';
            link.href = URL.createObjectURL(blob);
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 60000);
            resolve(true);
        }, 'image/png');
    });
}

export function createPhotoMode({
    viewport,
    canvas,
    camera,
    onChange,
    look,
    redraw,
    light,
    prepare,
}) {
    const bar = element('#photo-controls');
    const grid = element('#photo-grid');
    const error = element('#photo-error');
    /** @type {HTMLInputElement} */
    const angle = element('#photo-angle');
    /** @type {HTMLSelectElement} */
    const time = element('#photo-light');
    /** @type {HTMLButtonElement} */
    const save = element('#photo-save');
    const thirds = element('#photo-thirds');
    const original = camera.fov;
    function setAngle(value) {
        camera.fov = value;
        camera.updateProjectionMatrix();
        redraw();
    }
    function close() {
        if (bar.hidden) return;
        bar.hidden = grid.hidden = true;
        viewport.classList.remove('photographing');
        setAngle(original);
        onChange(false);
    }
    element('#photo-close').addEventListener('click', close);
    angle.addEventListener('input', () => setAngle(angle.valueAsNumber));
    time.addEventListener('change', () => light(time.value));
    thirds.addEventListener('click', () => {
        grid.hidden = !grid.hidden;
        thirds.setAttribute('aria-pressed', String(!grid.hidden));
    });
    save.addEventListener('click', async () => {
        save.disabled = true;
        error.hidden = true;
        try {
            // Copy immediately after the full-resolution draw, before WebGL discards it.
            await prepare();
            if (!bar.hidden) await download(canvas);
        } catch {
            error.hidden = false;
        } finally {
            save.disabled = false;
        }
    });
    let drag;
    canvas.addEventListener('pointerdown', (event) => {
        if (bar.hidden || !event.isPrimary || event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    canvas.addEventListener('pointermove', (event) => {
        if (bar.hidden || drag?.id !== event.pointerId) return;
        look(
            event.clientX - drag.x,
            event.clientY - drag.y,
            (canvas.clientWidth * original) / camera.fov,
        );
        drag.x = event.clientX;
        drag.y = event.clientY;
    });
    canvas.addEventListener('lostpointercapture', () => {
        drag = undefined;
    });
    return {
        get active() {
            return !bar.hidden;
        },
        open(current) {
            angle.value = String(original);
            time.replaceChildren(
                ...READY_TIMES.map(
                    (value) =>
                        new Option(
                            t(/** @type {import('./strings.js').StringKey} */ (value)),
                            value,
                        ),
                ),
            );
            time.value = current;
            bar.hidden = false;
            grid.hidden = thirds.getAttribute('aria-pressed') !== 'true';
            error.hidden = true;
            viewport.classList.add('photographing');
            onChange(true);
            angle.focus();
        },
        close,
    };
}
