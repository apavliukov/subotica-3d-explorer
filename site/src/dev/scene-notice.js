import './scene-notice.css';
import { saveView } from './keep-view.js';
import { element } from '../ui/element.js';

// Only the dev server loads this module; see watchScene in vite.config.js.
const notice = document.createElement('div');
notice.className = 'scene-notice';
notice.setAttribute('role', 'status');
notice.hidden = true;
const message = document.createElement('span');
const reload = document.createElement('button');
reload.type = 'button';
reload.textContent = 'Reload';
reload.addEventListener('click', () => {
    saveView();
    location.reload();
});
const dismiss = document.createElement('button');
dismiss.type = 'button';
dismiss.className = 'dismiss';
dismiss.textContent = '×';
dismiss.setAttribute('aria-label', 'Dismiss');
dismiss.addEventListener('click', () => (notice.hidden = true));
notice.append(message, reload, dismiss);
// Inside the viewport it stays visible in full screen too.
element('.viewport').append(notice);

// An update stays on offer until the page reloads, whatever later edits do.
let updated = false;

/** @param {boolean} failed */
function show(failed) {
    message.textContent = failed
        ? 'Scene import failed. See the terminal.'
        : 'The scene data was updated.';
    reload.hidden = failed;
    notice.hidden = !failed && !updated;
}

import.meta.hot?.on('scene:updated', () => {
    updated = true;
    show(false);
});
import.meta.hot?.on('scene:unchanged', () => show(false));
import.meta.hot?.on('scene:failed', () => show(true));
