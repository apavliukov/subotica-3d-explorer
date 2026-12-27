        // One closed strip with five ridges and a shallow scalloped hem.
        function quad(a, b, c, d, shade = marble) {
            const vertices = [];
            vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
            const fabric = new BufferGeometry();
            fabric.setAttribute('position', new Float32BufferAttribute(vertices, 3));
            fabric.computeVertexNormals();
            parts.push([fabric, shade]);
        }
        let previous;
        for (let i = -5; i <= 5; i++) {
            const valley = Math.abs(i % 2);
            const y = 0.055 + 0.003 * i * i + valley * 0.025;
            const back = -0.46 + valley * 0.09;
            const ring = [
                [i * 0.09, y, back],
                [i * 0.09, y, -0.19],
                [i * 0.07, 1.72, -0.05],
                [i * 0.07, 1.72, -0.28 + valley * 0.04],
            ];
            if (!previous) quad(...ring);
            else for (let j = 0; j < 4; j++) {
                const k = (j + 1) % 4;
                quad(previous[j], ring[j], ring[k], previous[k],
                    TINTED && j === 3 && valley ? relief : marble);
            }
            previous = ring;
        }
        quad(...previous.reverse());
