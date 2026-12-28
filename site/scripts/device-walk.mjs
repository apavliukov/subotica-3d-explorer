// @ts-nocheck: page expressions run in the remote browser and are untyped.
// Runs one automatic walk in Chrome on another device and saves its profile
// here. Speaks the DevTools protocol directly: Playwright's focus emulation
// masks a hidden tab, and a download would stay on the other machine.
//
//   node device-walk.mjs DEVTOOLS_URL PAGE_URL OUTPUT SCREEN
//   node device-walk.mjs DEVTOOLS_URL close
//
// SCREEN is `native` (the page as it is), `window` (1280 × 720, DPR 1) or
// `full`. scripts/performance/devices.py starts Chrome and the tunnels.
import { writeFile } from 'node:fs/promises';

const [devtools, pageUrl, output, screen] = process.argv.slice(2);
const START_MS = 60000;
const WALK_MS = 600000;
const POLL_MS = 5000;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function until(what, limit, step, check) {
    const end = Date.now() + limit;
    let problem = '';
    while (Date.now() < end) {
        try {
            const value = await check();
            if (value) return value;
        } catch (error) {
            if (error.fatal) throw error;
            problem = `: ${error.message}`;
        }
        await wait(step);
    }
    throw new Error(`Timed out waiting for ${what}${problem}`);
}

const request = (path) => fetch(devtools + path, { signal: AbortSignal.timeout(4000) });

// A phone also lists the owner's other tabs, so take only this page there.
// The laptop starts a Chrome of its own with a single tab.
const findPage = async () =>
    (await (await request('/json')).json()).find(
        ({ type, url }) => type === 'page' && (screen !== 'native' || url === pageUrl),
    );

async function connect(target) {
    const address = new URL(target.webSocketDebuggerUrl);
    address.host = new URL(devtools).host;
    const socket = new WebSocket(address);
    const calls = new Map();
    let id = 0;
    const fail = (reason) => {
        for (const { reject } of calls.values()) {
            reject(Object.assign(new Error(reason), { fatal: true }));
        }
        calls.clear();
    };
    await new Promise((resolve, reject) => {
        socket.onopen = resolve;
        socket.onerror = () => reject(new Error('Chrome refused the DevTools connection'));
    });
    socket.onclose = () => fail('Lost the connection to Chrome');
    socket.onmessage = ({ data }) => {
        const { id: answered, error, result } = JSON.parse(data);
        const call = calls.get(answered);
        calls.delete(answered);
        if (error) call?.reject(new Error(error.message));
        else call?.resolve(result);
    };
    const send = (method, params = {}) =>
        new Promise((resolve, reject) => {
            if (socket.readyState !== WebSocket.OPEN) {
                reject(Object.assign(new Error('Lost the connection to Chrome'), { fatal: true }));
                return;
            }
            calls.set(++id, { resolve, reject });
            socket.send(JSON.stringify({ id, method, params }));
        });
    const evaluate = async (expression) => {
        const { result, exceptionDetails } = await send('Runtime.evaluate', {
            expression,
            awaitPromise: true,
            returnByValue: true,
        });
        if (exceptionDetails) {
            throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        }
        return result.value;
    };
    return { send, evaluate, close: () => socket.close() };
}

const BUTTON = (name) =>
    `[...document.querySelectorAll('.profiler button')].find((b) => b.textContent === '${name}')`;

async function click(page, name) {
    const [x, y] = await page.evaluate(`(() => {
        const button = ${BUTTON(name)};
        button.scrollIntoView({ block: 'center' });
        const box = button.getBoundingClientRect();
        return [box.x + box.width / 2, box.y + box.height / 2];
    })()`);
    // Trusted input: full screen needs a real user gesture.
    for (const type of ['mousePressed', 'mouseReleased']) {
        await page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    }
}

async function run() {
    const target = await until('the page in Chrome', START_MS, 500, findPage);
    const page = await connect(target);
    try {
        if (screen === 'window') {
            await page.send('Emulation.setDeviceMetricsOverride', {
                width: 1280,
                height: 720,
                deviceScaleFactor: 1,
                mobile: false,
            });
        }
        if (target.url !== pageUrl) await page.send('Page.navigate', { url: pageUrl });
        await until('the walk to load', START_MS, 500, () =>
            page.evaluate(`location.href === ${JSON.stringify(pageUrl)} &&
                Boolean(${BUTTON('Auto walk')}) && !document.querySelector('#start').disabled`),
        );
        if ((await page.evaluate('document.visibilityState')) !== 'visible') {
            throw new Error('The page is not visible. Unlock the screen and bring Chrome forward.');
        }
        await page.evaluate(`window.benchErrors = [];
            window.addEventListener('error', (e) => window.benchErrors.push(e.message));
            window.addEventListener('unhandledrejection',
                (e) => window.benchErrors.push(String(e.reason)));`);
        // Chrome refuses full screen in a window without focus, and the task
        // scheduler opens one in the background.
        await page.send('Page.bringToFront');
        await wait(500);
        await click(page, screen === 'full' ? 'Auto walk, full screen' : 'Auto walk');
        await until('the walk to start', 10000, 250, () =>
            page.evaluate(`document.querySelector('.profiler').hidden`),
        );
        await until('the walk to end', WALK_MS, POLL_MS, () =>
            page.evaluate(`!document.querySelector('.profiler').hidden`),
        );
        // The panel returns just before the final message.
        await wait(500);
        const status = await page.evaluate(`document.querySelector('.profiler p').textContent`);
        if (!status.startsWith('Done.')) throw new Error(status);
        // Take the report from the profiler's own download, before it is a file.
        const report = await page.evaluate(`(async () => {
            const create = URL.createObjectURL;
            const click = HTMLAnchorElement.prototype.click;
            let blob;
            URL.createObjectURL = (value) => create.call(URL, (blob = value));
            HTMLAnchorElement.prototype.click = () => {};
            try {
                ${BUTTON('Save JSON')}.click();
            } finally {
                URL.createObjectURL = create;
                HTMLAnchorElement.prototype.click = click;
            }
            return blob.text();
        })()`);
        await writeFile(output, report);
        const errors = await page.evaluate('window.benchErrors');
        if (errors.length) throw new Error(errors.join('\n'));
    } finally {
        page.close();
        await request(`/json/close/${target.id}`).catch(() => {});
    }
}

async function closeBrowser() {
    const browser = await until('Chrome', 4000, 500, async () =>
        (await request('/json/version')).json(),
    );
    // Chrome may drop the connection before it answers.
    await (await connect(browser)).send('Browser.close').catch(() => {});
}

(pageUrl === 'close' ? closeBrowser() : run()).then(
    () => process.exit(),
    (error) => {
        console.error(error.message);
        process.exit(1);
    },
);
