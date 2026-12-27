        if (x === 13.59 && z === -68.21) {
            const torso = parts.at(-1)[0];
            const points = torso.attributes.position;
            const vertices = [];
            for (let i = 0; i < points.count; i += 3) {
                const face = [i, i + 1, i + 2].map(j => [
                    points.getX(j), points.getY(j), points.getZ(j),
                ]);
                // Lower both ends of the top edge and split its two incident faces.
                const top = face.filter(p => p[1] > 1.65);
                for (const p of top) p[1] = 1.59;
                if (top.length === 2) {
                    const k = face.findIndex(p => p[1] < 1.59);
                    const a = face[k], b = face[(k + 1) % 3], c = face[(k + 2) % 3];
                    const ridge = [x, 1.69, z];
                    vertices.push(...a, ...b, ...ridge, ...a, ...ridge, ...c);
                } else {
                    vertices.push(...face.flat());
                }
            }
            if (vertices.length !== 22 * 9) throw Error('Unexpected shoulder topology');
            torso.deleteAttribute('normal');
            torso.setAttribute('position', new Float32BufferAttribute(vertices, 3));
            torso.computeVertexNormals();
        }
