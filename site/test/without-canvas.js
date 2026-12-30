// The ceramic draws its tiles on a canvas, which Node lacks. The geometry does
// not depend on it.
/** @param {() => void} build */
export function withoutCanvas(build) {
    /** @type {any} */
    const nothing = new Proxy(() => {}, {
        get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : nothing),
        apply: () => nothing,
        set: () => true,
    });
    const global = /** @type {any} */ (globalThis);
    const { document } = global;
    global.document = { createElement: () => ({ getContext: () => nothing }) };
    try {
        build();
    } finally {
        global.document = document;
    }
}
