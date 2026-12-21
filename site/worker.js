// Cloudflare serves matching static assets before invoking this Worker.
const kinds = new Set([
    'scene',
    'initialize',
    'webgl-unavailable',
    'webgl-lost',
    'runtime',
    'rejection',
]);

export default {
    async fetch(request) {
        const url = new URL(request.url);
        if (url.pathname !== '/client-error' || url.search)
            return new Response(null, { status: 404 });
        if (request.method !== 'POST')
            return new Response(null, { status: 405, headers: { Allow: 'POST' } });
        const headers = request.headers;
        if (headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });

        const kind = headers.get('X-Walk-Error');
        const bundle = headers.get('X-Walk-Bundle');
        const location = headers.get('X-Walk-Location');
        if (
            !kinds.has(kind) ||
            !/^index-[\w-]{8}\.js$/.test(bundle) ||
            !/^\d{1,8}:\d{1,8}$/.test(location)
        ) {
            return new Response(null, { status: 400 });
        }
        console.error({ event: 'walk-client-error', kind, bundle, location });
        return new Response(null, { status: 204 });
    },
};
