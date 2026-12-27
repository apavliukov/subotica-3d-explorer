import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function variant(source, name) {
    const bars = [
        "rectangle(x - 0.035, sill + 0.18, 0.07, 1.87, masonry.wood, 0.07);",
        "rectangle(x - 0.03, 9.54, 0.06, 2.17, masonry.wood, 0.08);",
    ];
    for (const bar of bars) assert.equal(source.split(bar).length, 2);
    if (name === "stripped") return bars.reduce((s, bar) => s.replace(bar, ""), source);
    assert.equal(name, "reordered");
    // Collect rectangle arguments per frontage, then emit them after all elevations.
    const trial = bars
        .reduce(
            (s, bar) =>
                s.replace(bar, bar.replace("rectangle(", "rectangle.enqueue(")),
            source,
        )
        .replace(
            "const north = frontage.map",
            `const panels = frontage.map(() => []);
            const tail = frontage.map(([a, b], i) => [
                a, b, (_, draw) => panels[i].forEach(args => draw(...args)),
            ]);
            const north = frontage.map`,
        )
        .replace(
            "([start, end, bays, entrance]) =>",
            "([start, end, bays, entrance], i) =>",
        )
        .replace(
            "=> drawFrontage(length, rectangle, polygon, bays, entrance),",
            `=> {
                rectangle.enqueue = (...args) => panels[i].push(args);
                drawFrontage(length, rectangle, polygon, bays, entrance);
            },`,
        )
        .replace(
            "[...north, ...elevations]",
            "[...north, ...elevations, ...tail]",
        );
    assert.ok(trial.includes("...tail]"));
    return trial;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [, , file, name] = process.argv;
    writeFileSync(file, variant(readFileSync(file, "utf8"), name));
}
