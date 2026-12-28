# Map pages

A map page shows one kind of content on the plan of the square, without the
3D scene. There are three: `sound.html`, `places.html` and `finds.html`. They
should read as one map with different layers, so follow these rules on each
page and on any new one.

## The map

- Every page opens on the same north-up plan of the whole 300 m square, the
  one the minimap covers. Do not crop it to fit the content.
- `site/src/ui/street-plan.js` draws the plan from `scene.json`. Pages do not
  draw buildings or choose their colours.
- `createPlanMap` in `site/src/ui/plan-map.js` adds the + and − buttons, with
  the same steps on every page. Visitors zoom in for detail.
- Zooming keeps the selected point in place. Dragging moves a zoomed map,
  except on the sound page, where it moves the listener and the view follows.
- Put numbered markers on the map with `pin()`. They keep their size at every
  step. Draw what has a real size, such as a hearing range, in the SVG in scene
  metres.

## The layout

- The map comes first: on the left on a wide screen, on top on a phone.
- The content of the layer goes on the right, or below on a phone. Selecting a
  marker selects its entry there, and the reverse.
- Positions, distances and texts come from the modules the walk uses. A page
  keeps no copy of them.
- Keep the OpenStreetMap attribution under the map.

## The language

- A page with translated text has the round flag menu of the welcome card in
  the top right corner: an empty `<div id="language" class="language">`,
  `createLanguageMenu()` and `language-menu.css`. Do not build another control.
- Its texts are in `site/src/ui/strings.js`, in every language.
- The sound page is still in English only. It gets the menu together with its
  translations, because a menu that changes nothing would mislead.

## Adding a page

1. Create `site/<name>.html` and `site/src/<name>/page.js`. Start from
   `finds.html`.
2. Add the file to `site/vite.sound.config.js`, the `COPY` line in `Dockerfile`
   and the list in `scripts/check_walk_http.py`.
3. Check it at 1280 and 390 px, at the first and last zoom step, and in Russian
   and Hungarian, which have the longest texts.

## Later

One page could hold a single map with switches for sounds, places and finds,
and change the content beside it. The rules above keep that possible. It has
not been decided.
