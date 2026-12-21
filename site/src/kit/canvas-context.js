/**
 * The 2D context of `canvas`. The browser returns null only when the canvas
 * already holds another kind of context, which is a bug here.
 * @param {HTMLCanvasElement} canvas
 * @returns {CanvasRenderingContext2D}
 */
export function context2d(canvas) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('The canvas has no 2D context.');
    return context;
}
