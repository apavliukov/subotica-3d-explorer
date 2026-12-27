import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createTourPath, DETAIL_TOUR, TOUR } from "../../../../site/src/profile/tour.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [url, dir, mode, orbitSeconds = "6"] = process.argv.slice(2);
const orbit = mode.startsWith("orbit-");
const live = orbitSeconds === "live";
const close = orbit && orbitSeconds === "close";
const height = orbit ? Number(mode.slice(6)) : 720;
const width = height * 16 / 9;
const motion = mode === "motion";
const lateral = Array.from({ length: 21 }, (_, i) => [
    String(i).padStart(2, "0"), 31.937537 + (i - 10) / 40, DETAIL_TOUR, "Along the facade",
]);
const browser = await chromium.launch({
    channel: "chrome", headless: false,
    args: ["--ozone-platform=x11", "--mute-audio", "--ignore-gpu-blocklist", "--use-angle=gl-egl"],
});
try {
    const frames = [];
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", e => { console.error(e); errors.push(e); });
    for (const time of motion ? ["golden"] : ["noon", "golden", "dusk"]) {
        await page.goto(url + "?time=" + time);
        await page.addStyleTag({ content: `.viewport { width: ${width}px; height: ${height}px; border: 0; }` });
        await page.waitForFunction(() => window.capture && !document.querySelector("#start").disabled);
        if (live) await page.waitForFunction(() => window.probe?.warm.length > 0);
        for (const [view, seconds, route, stage] of live ? [683, 684, 685].map(i => [String(i), i / 60]) : close ? [["left"], ["right"]] : orbit ? [["orbit", Number(orbitSeconds)]] : motion ? lateral : [
            ["doorway", 30.936537, DETAIL_TOUR, "Portal approach"],
            ["square", 28.091393, TOUR, "Opening view, standing"],
            ["lateral", 31.937537, DETAIL_TOUR, "Along the facade"],
            ...(mode === "balcony" && time === "golden" ? [["left"], ["right"]] : []),
            ["flight", 17.5],
        ]) {
            let pose = route ? createTourPath(route).at(seconds) : null;
            if (view === "left" || view === "right") {
                const side = view === "left" ? -1 : 1;
                const angle = 2 * Math.atan2(0.953, 0.303);
                const u = Math.sin(angle), v = Math.cos(angle);
                pose = {
                    x: -18.505 + side * 13 * -v - 6 * u,
                    z: -24.06 + side * 13 * -u + 6 * v,
                    yaw: -angle - Math.atan2(side * 4.8, 6),
                    pitch: 0.39,
                };
            }
            assert.equal(pose?.stage, stage);
            await page.evaluate(p => window.capture(p), live ? seconds : pose);
            await page.waitForFunction(() => !!window.result);
            const { image, ...data } = await page.evaluate(() => window.result);
            assert.equal(data.time, time);
            assert.equal(data.flight, !pose);
            if (live) assert.ok(data.position[1] > 40 && data.position[1] < 65);
            else if (orbit && seconds === 11) assert.ok(data.position[1] > 56 && data.position[1] < 64);
            else if (orbit && !close) assert.ok(data.position[1] > 92 && data.position[1] < 98);
            else if (!pose) assert.deepEqual(data.position, [-33, 6, -80]);
            const name = time + "-" + view;
            console.log(name, data.gpu, data.position);
            writeFileSync(dir + "/" + name + ".png", Buffer.from(image.split(",")[1], "base64"));
            frames.push({ name, seconds, ...data });
        }
    }
    assert.equal(errors.length, 0);
    writeFileSync(dir + "/frames.json", JSON.stringify({ chrome: browser.version(), frames }, null, 2) + "\n");
} finally {
    await browser.close();
}
