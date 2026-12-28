import { hiddenYard, passagePlan } from '../buildings/street-rows.js';
import { CITY_HALL, polygons } from '../world.js';
import { context2d } from '../kit/canvas-context.js';
import { surfaceColor } from '../kit/materials.js';

export function createMinimap(canvas, data) {
    const context = context2d(canvas);
    const [west, north, east, south] = data.bounds;
    const scale = Math.min(canvas.width / (east - west), canvas.height / (south - north));
    const x = (eastMetres) => (eastMetres - west) * scale;
    const y = (southMetres) => (southMetres - north) * scale;
    const background = document.createElement('canvas');
    background.width = canvas.width;
    background.height = canvas.height;
    const pencil = context2d(background);
    pencil.fillStyle = '#e9e9dd';
    pencil.fillRect(0, 0, canvas.width, canvas.height);

    pencil.strokeStyle = '#d9ded0';
    pencil.beginPath();
    for (let offset = north + 50; offset < south; offset += 50) {
        pencil.moveTo(0, y(offset));
        pencil.lineTo(canvas.width, y(offset));
    }
    for (let offset = west + 50; offset < east; offset += 50) {
        pencil.moveTo(x(offset), 0);
        pencil.lineTo(x(offset), canvas.height);
    }
    pencil.stroke();

    function fillPolygons(geometry, color) {
        pencil.fillStyle = color;
        for (const polygon of polygons(geometry)) {
            pencil.beginPath();
            for (const ring of polygon) {
                const [[startX, startZ], ...rest] = ring;
                pencil.moveTo(x(startX), y(startZ));
                for (const [eastMetres, southMetres] of rest) {
                    pencil.lineTo(x(eastMetres), y(southMetres));
                }
                pencil.closePath();
            }
            pencil.fill('evenodd');
        }
    }
    for (const surface of data.surfaces) {
        fillPolygons(surface.geometry, surfaceColor(surface));
    }
    for (const building of data.buildings) {
        if (hiddenYard(building)) continue;
        fillPolygons(building.geometry, building.osm_id === CITY_HALL ? '#ac603d' : '#899587');
    }

    const passage = passagePlan(data);
    if (passage) fillPolygons({ type: 'Polygon', coordinates: [passage] }, '#e9e9dd');

    return (position, heading, entries = /** @type {any[]} */ ([])) => {
        context.drawImage(background, 0, 0);
        context.save();
        context.font = 'bold 24px sans-serif';
        context.textAlign = 'center';
        context.lineWidth = 5;
        context.strokeStyle = '#fffdf5';
        context.fillStyle = '#74361f';
        for (const { find, found } of entries) {
            if (found) continue;
            context.strokeText('?', x(find.x), y(find.z) + 8);
            context.fillText('?', x(find.x), y(find.z) + 8);
        }
        context.translate(x(position.x), y(position.z));
        context.rotate(Math.atan2(heading.x, -heading.z));
        context.lineWidth = 2.2;
        context.strokeStyle = '#fffdf5';
        context.fillStyle = '#273f34';
        context.beginPath();
        context.moveTo(0, -13);
        context.lineTo(8, 8);
        context.lineTo(0, 4);
        context.lineTo(-8, 8);
        context.closePath();
        context.fill();
        context.stroke();
        context.restore();
    };
}
