// Lets Node build the walk's scene. Canvas textures draw into a context that
// records nothing, so the geometry is complete and the textures are blank.
const context = new Proxy(
    {},
    {
        get: (target, key) => (key in target ? target[key] : () => ({ addColorStop() {} })),
        set: (target, key, value) => ((target[key] = value), true),
    },
);

export function stubCanvas() {
    globalThis.document ??= /** @type {Document} */ (
        /** @type {unknown} */ ({
            createElement: () => ({ getContext: () => context, width: 0, height: 0 }),
        })
    );
}
