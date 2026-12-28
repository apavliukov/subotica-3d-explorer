import { currentLanguage } from './i18n.js';

export function createFindNote(viewport) {
    const label = document.createElement('output');
    label.className = 'find-note';
    label.hidden = true;
    viewport.append(label);
    let timer;
    return (note, count, total) => {
        clearTimeout(timer);
        label.textContent = note ? `${note[currentLanguage()]}  ·  ${count}/${total}` : '';
        label.hidden = !note;
        if (note)
            timer = setTimeout(() => {
                label.hidden = true;
            }, 5000);
    };
}

export function drawFinds(canvas, bounds, entries, visitor) {
    const [west, north, east, south] = bounds;
    const scale = Math.min(canvas.width / (east - west), canvas.height / (south - north));
    const context = canvas.getContext('2d');
    context.save();
    context.font = 'bold 24px sans-serif';
    context.textAlign = 'center';
    context.lineWidth = 5;
    context.strokeStyle = '#fffdf5';
    context.fillStyle = '#74361f';
    for (const { find, found } of entries) {
        if (found) continue;
        const x = (find.x - west) * scale;
        const y = (find.z - north) * scale;
        const offset = Math.hypot(find.x - visitor.x, find.z - visitor.z) * scale < 24 ? -23 : 8;
        context.strokeText('?', x, y + offset);
        context.fillText('?', x, y + offset);
    }
    context.restore();
}
