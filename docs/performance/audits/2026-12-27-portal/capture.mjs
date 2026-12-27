import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createTourPath, DETAIL_TOUR, TOUR } from "../../../../site/src/profile/tour.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [url, dir, mode] = process.argv.slice(2);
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
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", e => { console.error(e); errors.push(e); });
    for (const time of motion ? ["golden"] : ["noon", "golden", "dusk"]) {
        await page.goto(url + "?time=" + time);
        await page.addStyleTag({ content: ".viewport { width: 1280px; height: 720px; border: 0; }" });
        await page.waitForFunction(() => window.capture && !document.querySelector("#start").disabled);
        for (const [view, seconds, route, stage] of motion ? lateral : [
            ["doorway", 30.936537, DETAIL_TOUR, "Portal approach"],
            ["square", 28.091393, TOUR, "Opening view, standing"],
            ["lateral", 31.937537, DETAIL_TOUR, "Along the facade"],
            ["flight", 17.5],
        ]) {
            const pose = route ? createTourPath(route).at(seconds) : null;
            assert.equal(pose?.stage, stage);
            await page.evaluate(p => window.capture(p), pose);
            await page.waitForFunction(() => !!window.result);
            const { image, ...data } = await page.evaluate(() => window.result);
            assert.equal(data.time, time);
            assert.equal(data.flight, !pose);
            if (!pose) assert.deepEqual(data.position, [-33, 6, -80]);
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
