# Map page

`site/map.html` shows the square without the 3D scene: one plan and a switch
for its layers of sounds, places and scenes. One layer is active at a time. Its
marks appear on the plan and its content beside it. The zoom, the position of
the map and the language stay when the layer changes.

## Links and frames

| Address             | Opens                   |
| ------------------- | ----------------------- |
| `/map`              | The first layer, sounds |
| `/map?layer=sounds` | Sounds                  |
| `/map?layer=places` | Places                  |
| `/map?layer=scenes` | Scenes                  |

Add `&lang=en` to fix the language. Without it the page follows the visitor's
last choice, then the browser. In development the address is `/map.html`.

`/sound`, `/places` and `/finds` were separate pages. `site/worker.js` redirects
them to their layers and keeps the rest of the query, so old links and frames
still work. The live check in `scripts/check_walk_http.py` opens all three.

The same addresses work in a frame on pavliukov.com:

```html
<iframe
    src="https://subotica.pavliukov.com/map?layer=places&lang=en"
    title="…"
    loading="lazy"
></iframe>
```

- Inside a frame the page shows one layer: it hides its title, the layer switch
  and the links between layers. The language menu stays.
- It posts `{ type: 'subotica-map:height', height }` to the parent page, at load
  and after every change of its content height in pixels. It sends the same
  height as `subotica-sound:height` for articles that still frame `/sound`.
- Several frames can share one article. They use the same files, about 170 kB
  compressed for the plan and code plus a 185 kB flag for the language menu, so the browser can reuse them. Pictures
  load with the scenes, recordings only once something plays.
- Starting a sound in one frame stops the others.

## One source for the page and the walk

The page keeps no list of its own. Each layer reads what the walk uses:

| Layer  | List                                           | Texts               |
| ------ | ---------------------------------------------- | ------------------- |
| Sounds | `SOUND_SOURCES` in `environment/soundscape.js` | `ui/strings.js`     |
| Places | `places` in `ui/places.js`                     | `ui/strings.js`     |
| Finds  | `definitions` in `finds/index.js`              | `note` of each find |

Visitors see "scenes"; the code and the notes below call them finds.

A new or moved entry therefore appears on the page by itself.
`site/test/map/layers.test.js` fails when an entry lacks something the page
needs. After adding:

- **a place:** nothing more, once its texts exist in every language.
- **a find:** take its picture with `node scripts/find-pictures.mjs <id>` in
  `site/`. Do the same after its look changes; no test notices that.
- **a sound:** add it to `SOUND_SOURCES` with a name in every language. Check
  that its label is clear of the others, or place it with `label`.
- **a sound of a find:** also set `find` to the id of the find. Both layers then
  mark the point of the find, and with a `url` its card gets a Listen button.
- **something of another kind** that a visitor may look for: add a layer.

## Adding a layer

1. Write `site/src/map/<name>-layer.js`. `layers.js` describes what a layer
   gets and returns. Use `linkPoints` for numbered pins with a card each.
2. Add it to `layers` in `site/src/map/layers.js` and to `LayerId`.
3. Extend `site/test/map/layers.test.js` with what its entries need.
4. Check it at 1280 and 390 px, at the first and last zoom step, in a 720 px
   frame, and in Russian and Hungarian, which have the longest texts.

## Rules

- The page opens on the same north-up plan of the whole 300 m square as the
  minimap. Do not crop it to fit a layer. `ui/street-plan.js` draws it.
- `ui/plan-map.js` owns zooming and dragging. Dragging the map always moves the
  map. A layer may use a click on it, as the sounds do for the listener.
- Pins and labels keep their size at every step. Draw what has a real size,
  such as a hearing range, in the SVG in scene metres.
- Every text is in `ui/strings.js` in all languages, names on the map included.
- Keep the OpenStreetMap attribution under the map.
