export function installMonitor(browser, bundleUrl) {
    const bundle = new URL(bundleUrl).pathname.split('/').pop();
    const seen = new Set();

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
        if (event.filename === bundleUrl) report('runtime', event.lineno, event.colno);
    });
    browser.addEventListener('unhandledrejection', () => report('rejection'));
    return report;
}
