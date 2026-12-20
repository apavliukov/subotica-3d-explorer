// Presentation presets read from the page URL.
//
//   ?time=noon|golden|dusk|night  lighting preset (noon is the default)
//   ?cinema=1                     GTAO, bloom, hidden interface, DPR up to 2
//   ?mute=1                       start with sound off
//   ?gtao=1, ?lens=1              single effects, as before
//   ?flight=0                     open on the spawn without the opening flight
//
// The settings panel edits the same settings and writes them back to the
// URL, so a link always reproduces the current view.
export const TIME_PRESETS = ['noon', 'golden', 'dusk', 'night'];
// Time presets the scene can already light. The others stay listed but off.
export const READY_TIMES = ['noon'];

// Settings as the URL states them, before cinema turns on its effects.
export const DEFAULT_SETTINGS = Object.freeze({
  time: 'noon', cinema: false, mute: false, gtao: false, lens: false,
});

export function readSettings(search) {
  const params = new URLSearchParams(search);
  const flag = name => params.get(name) === '1';
  const time = params.get('time');
  return {
    time: TIME_PRESETS.includes(time) ? time : DEFAULT_SETTINGS.time,
    cinema: flag('cinema'),
    mute: flag('mute'),
    gtao: flag('gtao'),
    lens: flag('lens'),
  };
}

// What the walk renders for a set of settings.
export function resolvePresets(settings) {
  const { time, cinema, mute } = settings;
  return {
    time,
    cinema,
    mute,
    gtao: cinema || settings.gtao,
    lens: cinema || settings.lens,
    maxPixelRatio: cinema ? 2 : 1.5,
  };
}

export function readPresets(search) {
  return resolvePresets(readSettings(search));
}

// The query string for `settings`, keeping parameters the walk does not own.
// Defaults are left out, so the plain walk keeps a clean URL.
export function settingsSearch(settings, search = '') {
  const params = new URLSearchParams(search);
  for (const [name, fallback] of Object.entries(DEFAULT_SETTINGS)) {
    const value = settings[name];
    params.delete(name);
    if (value === fallback) continue;
    params.set(name, typeof value === 'boolean' ? '1' : value);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}
