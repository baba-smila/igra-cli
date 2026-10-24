# @igrajs/audio — Architecture Deep-Dive

Audio-analysis plugin for IGRAjs: wraps Web Audio into a sketch-friendly metrics engine with BPM/beat detection, frequency→array mapping, and canvas visualization helpers.

**Package facts:** `@igrajs/audio` · ESM · main `dist/audio/src/index.js` · build = SWC (no typecheck), watch = `tsc -w` · deps: `@igrajs/core` (workspace), `rxjs`, `web-audio-beat-detector`, `lodash` · exports map TS sources with wildcard subpaths (`@igrajs/audio/analyser`, `/mapping`).

## The three-layer split — keep it

| Layer | Files | Role |
| --- | --- | --- |
| **Plugin factory** | [AudioPlugin.ts](src/AudioPlugin.ts), [AudioPlugin.options.ts](src/AudioPlugin.options.ts) | Config container + UI paths + instance factory. Never instantiated by users. |
| **Runtime instance** | [analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts), [analyser/AudioAnalyser.options.ts](src/analyser/AudioAnalyser.options.ts) | The metrics engine sketches actually use (`props.audio`). |
| **Utilities** | [mapping/](src/mapping/), [AudioDraw.ts](src/AudioDraw.ts), [AudioResponse.ts](src/AudioResponse.ts) | Frequency mapping + drawing helpers, independent of the plugin lifecycle. |

## Plugin lifecycle

1. Runtime constructs `AudioPlugin` (declared in sketch `settings.plugins.audio`).
2. `plugin.init(context)` — populates `paths.bindings.resource.options` with available `AudioResource` names (`resourceType = AudioResource` on the class).
3. `plugin.createInstance(context)` — resolves the selected audio resource, builds `AudioAnalyser` via `createAudioAnalyser()`, awaits its `init()`, returns it as `props.audio`.

## AudioAnalyser engine

[src/analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts) — implements `PluginAPI<AudioAnalyserOptions>`.

**Signal chain (init):** `AudioResourceInstance` (MediaStream/element source) → optional high-pass/low-pass filters (frequency min/max) → `AnalyserNode` (FFT `binCount` default 2048, smoothing 0.8, dB range −100…−30).

**Update loop:** ⚠️ a **manual `setInterval`** (default 50 ms) started in `init()` calls `update()` → `updateWaveform()` (time-domain, normalized 0–1) + `updateFrequency()` (bins, region volumes, drums, overall volume). This package does **not** use core's `Renderer` base class (the body plugin does).

**Metrics model** (`audio.metrics`):

- **Regions:** `low`, `mid`, `high`, `lowNmid`, `midNhi`, `all`
- **Drums:** `kick`, `snare`, `guitarLow/Mid/High` (frequency-range detection with cached closest-bin lookup)
- **Beats:** `eighth` … `octuple` via BPM timer (see `beat()`)
- **Volume:** amplitude-based or average, with threshold

**BPM subsystem:** `web-audio-beat-detector` analyzes buffers captured by a `MediaRecorder` on the stream every `detectBPMInterval` (default 30 s); `beat()` then schedules metronome-style beat flags across 7 subdivision levels.

**Disposal:** stops recorder, clears intervals, calls the resource's dispose callback (stored as `_disposeResource`).

**Public surface:** `metrics`, `waveformData`, `frequency.{list,data,volume}`, `onUpdated` (⚠️ RxJS Subject that **never emits** — see IMPROVEMENTS).

## AudioMapping

[mapping/AudioMapping.ts](src/mapping/AudioMapping.ts) — `AudioMapping.map(analyser, array|length, options)`: assigns frequency bins to elements of an arbitrary array, then `volume(index)` reads per-element loudness.

Strategies ([mapping/AudioMapping.options.ts](src/mapping/AudioMapping.options.ts)):

- `normal` — 1:1 index mapping
- `shuffle` — randomized assignment
- `group` — elements sharing `groupProperty` value map to consecutive bins

Modes: `frequency` | `waveform`; flags: `reverse`, `reverseGroups`, `firstFrequencyOnly`. `validate()` checks whether a cached mapping still matches the analyser/array before recomputing.

## Drawing utilities

- [AudioDraw.ts](src/AudioDraw.ts) — static `waveform(context, audio, …)` and `spectrum(context, audio, …)` renderers using core's `applyStyle`/`applyStrokeStyle`; per-bar dynamic styling supported.
- [AudioResponse.ts](src/AudioResponse.ts) — `applyAudioResponse(context, audio, opts)`: maps a chosen metric to canvas transforms (scale, rotate, opacity, translate). ⚠️ calls `value.map(...)` on a raw number — this only works because core's prototype extensions are loaded (see IMPROVEMENTS).

## Options & UI bindings

All tunables live in `*.options.ts` as `type + defaults + SketchPaths`. `AudioAnalysisPluginOptionsPaths` exposes discrete ranges to Tweakpane: `binCount` (32–8192 powers of two), `interval` (≤1000 ms), `detectBPMInterval` (1–10 s), advanced node settings (smoothing, dB range, frequency filters, contrast), and mapping mode/strategy.

## Gotchas

- `onUpdated` exists but never fires — don't subscribe to it.
- `guitarHigh` drum range is inverted (`[500, 100]`) and always reads 0.
- The manual interval is not tied to the render loop — metrics update independently of frames.
- `AudioMapping` assumes the analyser's bin layout; changing `binCount` invalidates cached mappings (call `validate()`).
- Depends only on `@igrajs/core` — keep it that way.

Real usage exemplars: `sketches/src/sketches/emergent/`, `sketches/src/sacred/` (group-strategy mapping per petal set).

Known bugs and improvement plan: [IMPROVEMENTS.md](IMPROVEMENTS.md).
