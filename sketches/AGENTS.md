# @igrajs/sketches — Agent Guide

The sketch collection: canonical consumer of `@igrajs/core`, `@igrajs/audio`, `@igrajs/body`. This is where framework usage patterns live — imitate what's here when writing new sketches. (Intentionally no README; this file + per-sketch code is the documentation.)

**Package facts:** `@igrajs/sketches` · ESM · no publishable dist (dev package) · local `#*` imports map to `src/*` via package.json `imports` · [igra.config.ts](igra.config.ts) sets `mainSketch`.

## How sketches consume the framework

Every sketch entry is:

```ts
export default sketch(settings, lifeFunc, options);
```

- **settings** — `SketchSettings<TPlugins, TResources>` & custom fields. Declares `plugins: { audio: AudioPlugin }`, `resources: { audio: { source: 'microphone', url: ASSETS.audio[...] } }`, plus sketch-specific tunables.
- **lifeFunc** — receives props (render context, width/height, `audio`, `body`, settings); either returns a draw function `({ time, audio, body }) => {...}` or a lifecycle object `{ render, resize, start, end, clean }`.
- **options** — `breaking` paths (settings that force re-init), plugin/resource ctors, pane/p5/tone options.

Typed settings pattern (see `emergent`):

```ts
interface EmergentSettings extends SketchSettings<
  { audio: AudioPlugin },      // plugins
  { audio: AudioResource }     // resources
> { /* custom fields */ }
```

Imports come straight from package subpaths: `@igrajs/core/art/grid`, `@igrajs/core/types/class/RenderContext`, `@igrajs/audio`, `@igrajs/body`. Assets come from the untyped `ASSETS` global (`ASSETS.audio['time.mp3']`, `ASSETS.models...`).

## Subsystems (one paragraph each)

- **[src/sacred/](src/sacred/)** — class-based generative geometry. Abstract `Sacred` base owns `SacredPetalSet`s + `SacredLines`; subclasses (`FlowerOfLife`, `FruitOfLife`) are dispatched through a **registry** (`getSacredType(settings.sacred.type)`) selected by settings. Audio drives petals via group-strategy `AudioMapping`; body can drive drawing via `BodyDrawing`.
- **[src/animation/](src/animation/)** — scene/layer framework for sequenced media: `Animation` → `Scene[]` (timed windows, per-scene offscreen canvas) → `Layer[]` (image/video with behavior, position, filters, `audioResponse`, POV offsets). Sophisticated but currently unused by the example sketches.
- **[src/drawing/](src/drawing/)** — reusable draw utilities: `BodyDrawing` (style-keyed body rendering, e.g. `splitOfTheSea`), audio/noise grid helpers.
- **[src/line/](src/line/)** — line-based sketch family.
- **[src/sketches/](src/sketches/)** — the actual runnable sketch entries (e.g. `emergent`, `sacred`) that wire the subsystems into `sketch()` calls.

## Gotchas

- `ASSETS` is `any` — asset-key typos fail only at runtime.
- `audio`/`body` props are optional at runtime even when declared — guard before dereferencing.
- Settings objects get mutated by the pane/HMR — don't treat your exported `settings` as immutable.
- Standard canvas discipline: `d2.save()` → transform → draw → `d2.restore()` everywhere (43+ occurrences; don't leak state).
- `RenderContext` vs `SketchContext`: init code gets `SketchContext`, render code gets `RenderContext`. Animation subsystem creates **per-scene offscreen canvases** — watch memory with many scenes.

Framework contracts: [../core/AGENTS.md](../core/AGENTS.md) · [../audio/AGENTS.md](../audio/AGENTS.md) · [../body/AGENTS.md](../body/AGENTS.md).
Findings: [IMPROVEMENTS.md](IMPROVEMENTS.md).
