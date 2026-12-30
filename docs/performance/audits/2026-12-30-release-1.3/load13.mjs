// Same arguments as device-walk.mjs. Presses T nine times on the welcome view, records frame
// gaps after each, then walks, opens the map and pauses. Also reports the gaps of the first seconds.
// With early=start or early=t in the URL it only presses Start or T as soon as Start is possible.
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
const early = new URL(pageUrl).searchParams.get('early');
const gpu = () => ev(`(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); })()`);
const click = async () => {
    const [x, y] = await ev(`(() => { const r = document.querySelector('#start').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
};
try {
    await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.draws = 0; window.first = []; let q = 0; (function f(t) { requestAnimationFrame(f); if (q) first.push([t, t - q]); q = t; })(0); for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function (...a) { window.draws++; return f.apply(this, a); }; } window.longest = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) longest.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); (function c() { if (document.querySelector('#world.complete')) window.completeAt = performance.now(); else requestAnimationFrame(c); })(); (function w() { const b = document.querySelector('#start'); if (b && !b.disabled) window.readyAt = performance.now(); else requestAnimationFrame(w); })();` });
    await send('Page.navigate', { url: pageUrl + '&r=' + Date.now() });
    for (let i = 0; ; i++) { try { if (await ev(`location.href.startsWith(${JSON.stringify(pageUrl + '&r=')}) && !document.querySelector('#start').disabled`)) break; } catch {} if (i > 1200) throw new Error('not loaded'); await wait(early ? 50 : 500); }
    await send('Page.bringToFront');
    if (early) {
        const pressed = await ev('performance.now()');
        if (early === 't') await key('KeyT', 't'); else await click();
        await wait(6000);
        await writeFile(output, JSON.stringify({ environment: { gpu: await gpu() }, runs: [], pressed, ready: await ev('readyAt'), complete: await ev('window.completeAt ?? null'), first: await ev('first'), tasks: await ev('longest') }));
        await shot('early'); throw 'done';
    }
    await wait(4000);
    const idle = async () => { const a = await ev('draws'); await wait(2000); return (await ev('draws')) - a; };
    const load = { ready: await ev('readyAt'), tasks: await ev('longest'), welcomeDraws: await idle(), first: await ev('first') };
    const gl = await ev(`(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); })()`);
    await ev(`window.errs = []; addEventListener('error', (e) => errs.push(e.message)); window.gaps = []; let p = performance.now(); (function f(t) { requestAnimationFrame(f); gaps.push([t, t - p]); p = t; })(performance.now()); 0`);
    const rows = [];
    for (let i = 0; i < 9; i++) {
        const from = await ev('performance.now()'); await key('KeyT', 't');
        if (i === 1) { await wait(350); await shot('fade'); }
        await wait(2500);
        rows.push(await ev(`(() => { const g = gaps.filter(([t]) => t > ${from}).map(([, d]) => d); return { time: new URLSearchParams(location.search).get('time') ?? 'default', max: Math.max(...g), over50: g.filter((d) => d > 50).length, over100: g.filter((d) => d > 100).length, frames: g.length }; })()`));
    }
    load.afterSwitchDraws = await idle();
    // Enters the walk, opens and closes the big map, then pauses.
    const [x, y] = await ev(`(() => { const r = document.querySelector('#start').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    await wait(3000); load.walkDraws = await idle(); await shot('walk');
    const gap = async () => { const from = await ev('performance.now()'); await key('KeyM', 'm'); await wait(2500); return ev(`Math.max(...gaps.filter(([t]) => t > ${from}).map(([, d]) => d))`); };
    load.mapOpen = await gap(); await shot('map'); load.mapClose = await gap();
    await ev(`document.pointerLockElement ? document.exitPointerLock() : 0`); await key('Escape', 'Escape'); await wait(2000);
    load.pauseDraws = await idle(); await shot('pause');
    await writeFile(output, JSON.stringify({ environment: { gpu: gl, viewport: await ev('[innerWidth, innerHeight, devicePixelRatio]') }, runs: [], rows, load, errors: await ev('errs') }, null, 1));
} catch (e) { if (e !== 'done') throw e; } finally { s.close(); await fetch(`${devtools}/json/close/${target.id}`).catch(() => {}); }
process.exit();
