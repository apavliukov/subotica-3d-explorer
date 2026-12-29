// Same arguments as device-walk.mjs. Opens photo mode, changes the light twice through every choice,
// saves right after a change and again at rest, and makes quick changes. Saves frame gaps and pictures.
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
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.draws = 0; window.first = []; let q = 0; (function f(t) { requestAnimationFrame(f); if (q) first.push([t, t - q]); q = t; })(0); for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function (...a) { window.draws++; return f.apply(this, a); }; } window.longest = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) longest.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); (function w() { const b = document.querySelector('#start'); if (b && !b.disabled) window.readyAt = performance.now(); else requestAnimationFrame(w); })();` });
    await send('Page.navigate', { url: pageUrl + '&r=' + Date.now() });
    for (let i = 0; ; i++) { try { if (await ev(`location.href.startsWith(${JSON.stringify(pageUrl + '&r=')}) && !document.querySelector('#start').disabled`)) break; } catch {} if (i > 1200) throw new Error('not loaded'); await wait(100); }
    await send('Page.bringToFront'); await wait(5000);
    await ev(`window.errs = []; addEventListener('error', (e) => errs.push(e.message));
        window.gaps = []; let p = performance.now(), n = draws; (function f(t) { requestAnimationFrame(f); gaps.push([t, t - p, draws - n]); p = t; n = draws; })(p);
        window.files = []; const make = URL.createObjectURL; URL.createObjectURL = (blob) => { files.push({ at: performance.now(), blob }); return make.call(URL, blob); };
        const press = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.download) press.call(this); }; 0`);
    await click(); await wait(2500); await ev(`document.querySelector('#photo-toggle').click()`); await wait(2000);
    if (!(await ev(`!document.querySelector('#photo-controls').hidden`))) throw new Error('photo mode did not open');
    const lights = await ev(`[...document.querySelectorAll('#photo-light input')].map((i) => i.value)`);
    const pick = (l) => `document.querySelector('#photo-light input[value="${l}"]').click();`;
    const rest = async (from) => { await wait(3000); for (let i = 0; i < 60; i++) { await wait(250); if (await ev(`(() => { const g = gaps.filter(([, , d]) => d); return performance.now() - (g.length ? g[g.length - 1][0] : 0) > 700; })()`)) break; } return ev(`(() => { const g = gaps.filter(([t]) => t > ${from}), d = g.filter(([, , n]) => n); return { max: Math.round(Math.max(...g.map(([, x]) => x))), over50: g.filter(([, x]) => x > 50).length, over100: g.filter(([, x]) => x > 100).length, drawn: d.length, seconds: d.length ? +((d[d.length - 1][0] - ${from}) / 1000).toFixed(2) : null }; })()`); };
    const change = async (code) => { const from = await ev(`(() => { const t = performance.now(); ${code} return t; })()`); return rest(from); };
    const save = async (name, light) => {
        const before = await ev('files.length');
        const from = await ev(`(() => { const t = performance.now(); ${light ? pick(light) : ''} requestAnimationFrame(() => { window.savedAt = performance.now(); document.querySelector('#photo-save').click(); window.saveBlock = performance.now() - savedAt; }); return t; })()`);
        for (let i = 0; (await ev('files.length')) === before; i++) { if (i > 80) throw new Error('no picture'); await wait(100); }
        const row = { name, light, ...(await rest(from)), click: await ev('Math.round(saveBlock)'), ready: await ev('Math.round(files[files.length - 1].at - savedAt)') };
        const picture = await ev(`new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(files[files.length - 1].blob); })`);
        await writeFile(output.replace('.json', `-${name}.png`), Buffer.from(picture, 'base64'));
        return row;
    };
    const start = await ev(`document.querySelector('#photo-light input:checked')?.value`);
    const order = [...lights.slice(lights.indexOf(start) + 1), ...lights.slice(0, lights.indexOf(start) + 1)];
    const rows = [];
    for (const turn of [1, 2]) for (const light of order) rows.push({ turn, light, ...(await change(pick(light))) });
    await shot('photo');
    const saves = [await save('fresh1', order[0]), await save('rest1'), await save('fresh2', order[1]), await save('rest2')];
    const quick = await change(order.map((l, i) => `setTimeout(() => { ${pick(l)} }, ${i * 150});`).join(' '));
    const still = await ev('draws'); await wait(2000);
    await writeFile(output, JSON.stringify({ environment: { gpu: await gpu(), viewport: await ev('[innerWidth, innerHeight, devicePixelRatio]') }, runs: [], lights, start, rows, saves, quick, restDraws: (await ev('draws')) - still, errors: await ev('errs') }, null, 1));
} catch (e) { if (e !== 'done') throw e; } finally { s.close(); await fetch(`${devtools}/json/close/${target.id}`).catch(() => {}); }
process.exit();
