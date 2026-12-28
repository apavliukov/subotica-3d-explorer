import { currentLanguage } from './i18n.js';

export function createFindNote() {
    const label = document.createElement('output');
    label.className = 'find-note';
    label.hidden = true;
    document.body.append(label);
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
