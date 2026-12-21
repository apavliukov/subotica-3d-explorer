/**
 * Reports uncaught errors from the bundle to the Worker, once per kind.
 * @param {EventTarget & { fetch: typeof fetch }} browser The window.
 * @param {string} bundleUrl URL of the running bundle.
 */
export function installMonitor(browser, bundleUrl) {
    const bundle = new URL(bundleUrl).pathname.split('/').pop() ?? '';
    const seen = new Set();

    /**
     * @param {string} kind
     * @param {number} [line]
     * @param {number} [column]
     */
    function report(kind, line = 0, column = 0) {
        if (seen.has(kind)) return;
        seen.add(kind);
        browser
            .fetch('/client-error', {
                method: 'POST',
                credentials: 'omit',
                referrerPolicy: 'origin',
                keepalive: true,
                headers: {
                    'X-Walk-Error': kind,
                    'X-Walk-Bundle': bundle,
                    'X-Walk-Location': `${line}:${column}`,
                },
            })
            .catch(() => {}); // Reporting must never cause another rejection.
    }

    browser.addEventListener('error', (event) => {
        const { filename, lineno, colno } = /** @type {ErrorEvent} */ (event);
        if (filename === bundleUrl) report('runtime', lineno, colno);
    });
    browser.addEventListener('unhandledrejection', () => report('rejection'));
    return report;
}
