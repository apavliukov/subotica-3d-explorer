// Same arguments as device-walk.mjs. Presses T nine times on the welcome view, records frame
// gaps after each, then opens photo mode with C. Saves gaps and screenshots.
import { writeFile } from 'node:fs/promises';
const [devtools, pageUrl, output, screen] = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => (await fetch(devtools + p, { signal: AbortSignal.timeout(4000) })).json();
if (pageUrl === 'close') {
    const v = await get('/json/version'); const u = new URL(v.webSocketDebuggerUrl); u.host = new URL(devtools).host;
    const s = new WebSocket(u); await new Promise((r) => (s.onopen = r)); s.send('{"id":1,"method":"Browser.close"}'); await wait(500); process.exit();
}
let target; for (let i = 0; i < 80 && !target; i++) { try { target = (await get('/json')).find((t) => t.type === 'page' && (screen !== 'native' || t.url === pageUrl)); } catch {} if (!target) await wait(500); }
const u = new URL(target.webSocketDebuggerUrl); u.host = new URL(devtools).host;
const s = new WebSocket(u); const calls = new Map(); let id = 0;
await new Promise((r, j) => { s.onopen = r; s.onerror = j; });
s.onmessage = ({ data }) => { const m = JSON.parse(data); const c = calls.get(m.id); calls.delete(m.id); if (c) m.error ? c[1](new Error(m.error.message)) : c[0](m.result); };
const send = (method, params = {}) => new Promise((r, j) => { calls.set(++id, [r, j]); s.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
const key = async (code, k) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) }); };
const shot = async (n) => writeFile(output.replace('.json', `-${n}.jpg`), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
try {
    if (target.url !== pageUrl) await send('Page.navigate', { url: pageUrl });
    for (let i = 0; ; i++) { try { if (await ev(`location.href === ${JSON.stringify(pageUrl)} && !document.querySelector('#start').disabled`)) break; } catch {} if (i > 120) throw new Error('not loaded'); await wait(500); }
    await send('Page.bringToFront'); await wait(4000);
    const gl = await ev(`(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); })()`);
    await ev(`window.errs = []; addEventListener('error', (e) => errs.push(e.message)); window.gaps = []; let p = performance.now(); (function f(t) { requestAnimationFrame(f); gaps.push([t, t - p]); p = t; })(performance.now()); 0`);
    const rows = [];
    for (let i = 0; i < 9; i++) {
        const from = await ev('performance.now()'); await key('KeyT', 't');
        if (i === 1) { await wait(350); await shot('fade'); }
        await wait(2500);
        rows.push(await ev(`(() => { const g = gaps.filter(([t]) => t > ${from}).map(([, d]) => d); return { time: new URLSearchParams(location.search).get('time') ?? 'default', max: Math.max(...g), over50: g.filter((d) => d > 50).length, over100: g.filter((d) => d > 100).length, frames: g.length }; })()`));
    }
    await key('KeyC', 'c'); await wait(2500); await shot('photo');
    const photo = await ev(`document.querySelector('.photo, .photo-mode, [class*=photo]:not(#photo-toggle)') ? 'present' : 'absent'`);
    await writeFile(output, JSON.stringify({ environment: { gpu: gl, viewport: await ev('[innerWidth, innerHeight, devicePixelRatio]') }, runs: [], rows, photo, errors: await ev('errs') }, null, 1));
} finally { s.close(); await fetch(`${devtools}/json/close/${target.id}`).catch(() => {}); }
process.exit();
