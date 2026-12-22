// GPU time per frame from EXT_disjoint_timer_query_webgl2. It shows the cost
// of a frame even when the display's refresh rate caps the frame rate.
// Results arrive a few frames late and land in the sample they belong to.
// Browsers without the extension leave `gpu` null.

/** @param {WebGL2RenderingContext} gl */
export function createGpuTimer(gl) {
    const extension = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    /** @type {{ query: WebGLQuery, sample: { gpu: number | null } }[]} */
    let pending = [];
    /** @type {WebGLQuery | null} */
    let running = null;

    function poll() {
        if (!pending.length) return;
        // The GPU changed its clock or lost time: no pending result is valid.
        if (gl.getParameter(extension.GPU_DISJOINT_EXT)) {
            for (const { query } of pending) gl.deleteQuery(query);
            pending = [];
            return;
        }
        while (pending.length) {
            const { query, sample } = pending[0];
            if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return;
            sample.gpu = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
            gl.deleteQuery(query);
            pending.shift();
        }
    }

    return {
        available: Boolean(extension),
        get pending() {
            return pending.length;
        },
        poll,
        begin() {
            if (!extension) return;
            poll();
            running = gl.createQuery();
            if (running) gl.beginQuery(extension.TIME_ELAPSED_EXT, running);
        },
        /** @param {{ gpu: number | null }} sample Receives the time in ms. */
        end(sample) {
            if (!running) return;
            gl.endQuery(extension.TIME_ELAPSED_EXT);
            pending.push({ query: running, sample });
            running = null;
        },
    };
}
