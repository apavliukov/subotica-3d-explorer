// WebGL discards the drawing buffer after presentation. Redraw if no frame
// is available, then let the browser fade the copy without driving the walk clock.
export function createLightTransition(world, canvas, draw) {
    let cover;
    let ready = false;
    function clear() {
        cover?.remove();
        cover = undefined;
        ready = false;
    }
    return {
        clear,
        capture(justDrawn = false) {
            clear();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const copy = document.createElement('canvas');
            copy.width = canvas.width;
            copy.height = canvas.height;
            const context = copy.getContext('2d');
            if (!context) return;
            if (!justDrawn) draw();
            context.drawImage(canvas, 0, 0);
            copy.style.pointerEvents = 'none';
            copy.setAttribute('aria-hidden', 'true');
            world.append(copy);
            cover = copy;
        },
        afterEffects(promise, requestFrame) {
            const copy = cover;
            if (!copy) return;
            promise.then(() => {
                if (copy !== cover) return;
                ready = true;
                requestFrame();
            });
        },
        afterDraw() {
            if (!ready) return;
            ready = false;
            const copy = cover;
            const fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 800,
                easing: 'ease-in-out',
                fill: 'forwards',
            });
            fade.onfinish = () => {
                if (copy === cover) clear();
            };
        },
    };
}
