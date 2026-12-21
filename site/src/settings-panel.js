import { defaultBloom, READY_TIMES, TIME_PRESETS } from './presets.js';

// One control per URL setting. Later presets (night, summer, weather) add a
// row here and a field in presets.js. A control with `button` is a round
// toggle button beside the panel instead of a row inside it.
export const SETTING_CONTROLS = [
  {
    name: 'time',
    label: 'Time of day',
    choices: TIME_PRESETS.map(value => ({
      value,
      label: { noon: 'Noon', golden: 'Golden', dusk: 'Dusk', night: 'Night' }[value],
      ready: READY_TIMES.includes(value),
    })),
  },
  { name: 'gtao', label: 'Ambient occlusion', impliedBy: 'cinema' },
  { name: 'lens', label: 'Bloom', impliedBy: 'cinema' },
  { name: 'perf', label: 'Performance overlay', hint: 'FPS and frame times, top left · P' },
  { name: 'mute', label: 'Sound', inverted: true, button: 'sound-toggle' },
  // Cinema is a link-only preset for presentations (?cinema=1): it fills
  // the window with both effects at DPR 2, too heavy to offer in the panel.
  { name: 'cinema', label: 'Cinema', linkOnly: true },
];

// A gear button opens a panel of SETTING_CONTROLS. `onChange` receives a
// new settings object each time a control changes, synchronously inside the
// click, so it may request full screen.
export function createSettingsPanel(button, panel, initial, onChange) {
  let settings = { ...initial };
  const inputs = new Map();
  const form = document.createElement('form');
  form.addEventListener('submit', event => event.preventDefault());

  for (const control of SETTING_CONTROLS) {
    if (control.linkOnly) continue;
    if (control.button) {
      const toggle = document.getElementById(control.button);
      toggle.addEventListener('click', () => {
        const pressed = toggle.getAttribute('aria-pressed') !== 'true';
        change(control.name, control.inverted ? !pressed : pressed);
      });
      inputs.set(control.name, toggle);
      continue;
    }
    if (control.choices) {
      const group = document.createElement('fieldset');
      group.className = 'setting choice';
      // The four times explain themselves; the legend is for screen readers.
      const legend = document.createElement('legend');
      legend.className = 'visually-hidden';
      legend.textContent = control.label;
      group.append(legend);
      const options = document.createElement('div');
      for (const choice of control.choices) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = control.name;
        input.value = choice.value;
        // An unready preset stays selectable when a link already chose it.
        input.disabled = !choice.ready && settings[control.name] !== choice.value;
        if (!choice.ready) label.title = 'Not lit yet';
        input.addEventListener('change', () => change(control.name, choice.value));
        label.append(input, document.createTextNode(choice.label));
        options.append(label);
      }
      group.append(options);
      form.append(group);
      continue;
    }
    const label = document.createElement('label');
    label.className = 'setting toggle';
    const text = document.createElement('span');
    text.textContent = control.label;
    if (control.hint) {
      const hint = document.createElement('small');
      hint.textContent = control.hint;
      text.append(hint);
    }
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.addEventListener('change', () => {
      change(control.name, control.inverted ? !input.checked : input.checked);
    });
    label.append(text, input);
    form.append(label);
    inputs.set(control.name, input);
  }
  panel.append(form);

  function change(name, value) {
    if (name === 'time' && settings.lens === defaultBloom(settings.time)) {
      settings.lens = defaultBloom(value);
    }
    settings = { ...settings, [name]: value };
    sync();
    onChange({ ...settings });
  }

  function sync() {
    for (const control of SETTING_CONTROLS) {
      if (control.linkOnly) continue;
      if (control.choices) {
        for (const input of form.elements[control.name]) {
          input.checked = input.value === settings[control.name];
        }
        continue;
      }
      const input = inputs.get(control.name);
      if (control.button) {
        const value = settings[control.name];
        input.setAttribute('aria-pressed', String(control.inverted ? !value : value));
        continue;
      }
      const implied = control.impliedBy && settings[control.impliedBy];
      const value = settings[control.name];
      input.checked = implied || (control.inverted ? !value : value);
      input.disabled = Boolean(implied);
    }
  }

  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  button.addEventListener('click', () => setOpen(panel.hidden));
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    setOpen(false);
    button.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
      setOpen(false);
    }
  });
  sync();
  setOpen(false);
  return {
    close: () => setOpen(false),
    // Changes a setting from outside the panel, such as leaving full screen.
    set(name, value) {
      if (settings[name] !== value) change(name, value);
    },
  };
}
