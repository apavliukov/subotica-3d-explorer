// Presentation presets read from the page URL.
//
//   ?time=noon|golden|dusk|night  lighting preset (noon is the default)
//   ?cinema=1                     GTAO, bloom, hidden interface, DPR up to 2
//   ?mute=1                       start with sound off
//   ?gtao=1, ?lens=1              single effects, as before
export const TIME_PRESETS = ['noon', 'golden', 'dusk', 'night'];

export function readPresets(search) {
  const params = new URLSearchParams(search);
  const flag = name => params.get(name) === '1';
  const time = params.get('time');
  const cinema = flag('cinema');
  return {
    time: TIME_PRESETS.includes(time) ? time : 'noon',
    cinema,
    mute: flag('mute'),
    gtao: cinema || flag('gtao'),
    lens: cinema || flag('lens'),
    maxPixelRatio: cinema ? 2 : 1.5,
  };
}
