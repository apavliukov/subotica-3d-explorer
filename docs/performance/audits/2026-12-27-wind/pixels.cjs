exports.measure = async (page, pose, steps) => {
    const result = await page.evaluate(
        async ({ pose, steps }) => {
            let a,
                b,
                peak = 0,
                event,
                count = 0,
                changes = 0,
                size;
            const shots = {};
            for (let i = -1; i <= steps; i++) {
                const c = await new Promise((resolve) => {
                    window.phase = i / 30;
                    window.snap = (canvas) => {
                        const gl = canvas.getContext("webgl2");
                        size = [canvas.width, canvas.height];
                        const pixels = new Uint8Array(
                            canvas.width * canvas.height * 4,
                        );
                        gl.readPixels(
                            0,
                            0,
                            ...size,
                            gl.RGBA,
                            gl.UNSIGNED_BYTE,
                            pixels,
                        );
                        if (i >= 0 && i <= 2)
                            shots[i] = canvas.toDataURL().split(",")[1];
                        resolve(pixels);
                    };
                    window.pose(pose);
                });
                if (a)
                    for (let j = 0; j < c.length; j += 4) {
                        const left = b[j + 1] - a[j + 1],
                            right = b[j + 1] - c[j + 1];
                        if (Math.abs(right) >= 16) changes++;
                        if (left * right <= 0) continue;
                        const contrast = Math.min(
                            Math.abs(left),
                            Math.abs(right),
                        );
                        if (contrast >= 16) count++;
                        if (contrast > peak) {
                            peak = contrast;
                            event = {
                                frame: i - 1,
                                x: (j / 4) % size[0],
                                y: size[1] - 1 - Math.floor(j / 4 / size[0]),
                                green: [a[j + 1], b[j + 1], c[j + 1]],
                            };
                        }
                    }
                a = b;
                b = c;
            }
            return { size, changes, count, peak, event, shots };
        },
        { pose, steps },
    );
    return result;
};
