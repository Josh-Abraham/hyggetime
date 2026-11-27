# Hyggetime

A React app built with [Vite](https://vitejs.dev/) and published to GitHub Pages at
https://josh-abraham.github.io/hyggetime.

## Development

```bash
npm install
npm start
```

Runs the dev server at [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

Outputs the production build to `build/`. Preview it locally with `npm run preview`.

## Republishing the GitHub Page

From a git clone with an `origin` remote and push access:

```bash
npm run republish
```

This runs `republish.sh`, which checks the git setup, installs dependencies if needed,
then runs `npm run deploy` (build, then push `build/` to the `gh-pages` branch).

Alternatively, run `npm run deploy` directly to skip the checks.

One-time setup: in the GitHub repo, go to Settings → Pages and set the source to the
`gh-pages` branch (root). Changes usually appear within a minute or two.

## Weather effects

Some scenes offer weather (light rain, heavy rain, snow, falling leaves) drawn over the video, plus a
matching colour grade. Users just pick an option; everything else is configured in `src/effects/`:

- `presets.js`: what each option means (particle kind, density, speed, wind, grade). Retune here and every scene follows.
- `sceneEffects.js`: which scenes offer weather and where it renders. A scene with no entry shows no weather control.
  - `tier: 'static'` is a fixed camera and may use window masks. `tier: 'continuous'` is a moving camera in one outdoor world (full frame only).
  - `regions: [{ id: 'full' }]` covers the frame. A region with a `mask` polygon (0-1 coordinates of the video frame) only renders inside that shape, e.g. a window. `grade: { scope: 'regions' }` keeps the room untouched and grades only the window.
- `renderers/`: renderers share one interface (`registry.js`), so a WebGL renderer can be added beside the canvas one.

To author or check a scene: `npm start`, then open
`/hyggetime/?author&t=<seconds>#scene=<Scene+Name>&effect=<presetId>`. The UI is hidden, the video plays muted from
`t`, and a labelled 0-1 grid is drawn over the video frame with the scene's current config outlined on it (window
shapes, lights, ground lines), so coordinates can be read straight off a screenshot. `__author.seek(s)`,
`__author.show(scene, effect, s)` and `__author.guides(false)` in the console sample other timestamps, switch scenes
and show the clean frame. Trace windows with as many points as the real shape needs (arches, objects on the sill);
the edge is feathered, so a close trace blends in.

Rain looks real when it reacts to the picture, but the video can't be read, so static scenes describe it instead:
`ground` (where the far and near rain lands, so it stops at the horizon instead of falling over the foreground)
and `lights` (lamps and lit windows: rain shows near them and fades away from them, which matters at night).
See the comments in `sceneEffects.js`.
Check the framing at a few points in the video before tracing: some videos open on a different shot.
Only use weather on videos whose framing stays the same for the whole video (or that stay outdoors throughout).
