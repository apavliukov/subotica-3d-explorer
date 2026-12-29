// Presentation presets read from the page URL.
//
//   ?time=noon|golden|dusk|night  lighting preset (golden is the default)
//   ?season=winter|autumn         season (winter is the default), independent of lighting
//   ?cinema=1                     GTAO, bloom, hidden interface, DPR up to 2
//   ?mute=1                       start with sound off
//   ?gtao=1, ?lens=1              single effects, as before
//   ?intro=1                      play the opening flight on load
//   ?sky=1                       shading where buildings hide the sky
//   ?map=0                       hide the minimap
//   ?perf=1                       performance overlay: FPS and frame times
//   ?profile=1                    frame profiler, read in main.js
//   ?lang=en|hu|sr|sr-Latn|hr|bs|cnr|ru  interface language, read in i18n.js
//
// The settings panel edits the same settings and writes them back to the
// URL, so a link always reproduces the current view.
export const TIME_PRESETS = ['noon', 'golden', 'dusk', 'night'];
// Time presets the interface offers. A preset missing here opens only from a link.
export const READY_TIMES = ['noon', 'golden', 'dusk', 'night'];

// Seasons whose scene is ready. Spring and summer join here, with their names in
// strings.js. Any other season in a link opens the default one.
export const SEASONS = ['winter', 'autumn'];

// The value after `value` in a loop. An unknown one moves on to the first.
const after = (values, value) => values[(values.indexOf(value) + 1) % values.length];

// The next ready time for the T key.
export const nextTime = (time) => after(READY_TIMES, time);

// The next season for the G key.
export const nextSeason = (season) => after(SEASONS, season);

// Low sun, lamps and lit windows glow. Noon draws without the effect chain.
export function defaultBloom(time) {
    return time !== 'noon';
}

// Settings as the URL states them, before cinema turns on its effects.
export const DEFAULT_SETTINGS = Object.freeze({
    season: 'winter',
    time: 'golden',
    cinema: false,
    mute: false,
    gtao: false,
    lens: true,
    perf: false,
    map: true,
    sky: false,
});

export function readSettings(search) {
    const params = new URLSearchParams(search);
    const flag = (name) => params.get(name) === '1';
    const requested = params.get('time') ?? '';
    const time = TIME_PRESETS.includes(requested) ? requested : DEFAULT_SETTINGS.time;
    const season = params.get('season') ?? '';
    return {
        season: SEASONS.includes(season) ? season : DEFAULT_SETTINGS.season,
        time,
        cinema: flag('cinema'),
        mute: flag('mute'),
        gtao: flag('gtao'),
        lens: params.has('lens') ? flag('lens') : defaultBloom(time),
        perf: flag('perf'),
        map: params.get('map') !== '0',
        sky: flag('sky'),
    };
}

// What the walk renders for a set of settings.
export function resolvePresets(settings) {
    const { season, time, cinema, mute, perf, map, sky } = settings;
    return {
        season,
        time,
        cinema,
        mute,
        perf,
        map,
        sky,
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
        if (value === (name === 'lens' ? defaultBloom(settings.time) : fallback)) continue;
        params.set(name, typeof value === 'boolean' ? String(Number(value)) : value);
    }
    const query = params.toString();
    return query ? `?${query}` : '';
}
