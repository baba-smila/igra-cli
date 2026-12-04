# @igrajs/audio — Architecture Deep-Dive

Audio-analysis plugin for IGRAjs: wraps Web Audio into a sketch-friendly metrics engine with realtime BPM + beat grid, instrument band/onset detection, spectral features, frequency→array mapping, and canvas visualization helpers.

**Package facts:** `@igrajs/audio` · ESM · main `dist/audio/src/index.js` · build = SWC (no typecheck), watch = `tsc -w`, test = `vitest` (`pnpm test`, suite in [test/](test/)) · deps: `@igrajs/core` (workspace), `rxjs`, `realtime-bpm-analyzer`, `lodash` · exports map TS sources with wildcard subpaths (`@igrajs/audio/analyser`, `/mapping`).

## The three-layer split — keep it

| Layer | Files | Role |
| --- | --- | --- |
| **Plugin factory** | [AudioPlugin.ts](src/AudioPlugin.ts), [AudioPlugin.options.ts](src/AudioPlugin.options.ts) | Config container + UI paths + instance factory. Never instantiated by users. |
| **Runtime instance** | [analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts), [analyser/AudioAnalyser.options.ts](src/analyser/AudioAnalyser.options.ts), [analyser/features.ts](src/analyser/features.ts) | The metrics engine sketches actually use (`props.audio`); `features.ts` holds the pure DSP helpers (rms/centroid/flux, `OnsetDetector`). |
| **Utilities** | [mapping/](src/mapping/), [AudioDraw.ts](src/AudioDraw.ts), [AudioResponse.ts](src/AudioResponse.ts) | Frequency mapping + drawing helpers, independent of the plugin lifecycle. |

## Plugin lifecycle

1. Runtime constructs `AudioPlugin` (declared in sketch `settings.plugins.audio`).
2. `plugin.init(context)` — populates `paths.bindings.resource.options` with available `AudioResource` names (`resourceType = AudioResource` on the class).
3. `plugin.createInstance(context)` — resolves the selected audio resource, builds `AudioAnalyser` via `createAudioAnalyser()`, awaits its `init()`, returns it as `props.audio`.

## AudioAnalyser engine

[src/analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts) — implements `PluginAPI<AudioAnalyserOptions>`.

**Signal chain (init):** `AudioResourceInstance` (MediaStream/element source) → optional high-pass/low-pass filters (frequency min/max) → `AnalyserNode` (FFT `binCount` default 2048, smoothing 0.8, dB range −100…−30).

**Update loop:** a **manual `setInterval`** (default 50 ms) started in `init()` calls `update()` → `updateWaveform()` (time-domain, normalized 0–1, RMS) + `updateFrequency()` (bins, region volumes, spectral features, instruments, overall volume), then emits `onUpdated`. Buffers are preallocated in `init()` and written in place — no per-tick allocation. This is a deliberate owner decision: the analyser is *not* a renderer and intentionally does not use core's `Renderer` base class; metrics update independently of frames.

**Metrics model** (`audio.metrics`):

- **Regions:** `low`, `mid`, `high`, `lowNmid`, `midNhi`, `all` (+ fine splits `loLow`…`hiHi`)
- **Instruments (band energies 0–1):** `kick` 40–120 Hz, `snare` 150–250 | 2k–5k (loudest band), `hihat` 8k–16k, `bass` 60–250, `melody` 250–2k, `presence` 2k–6k
- **Hits (onset flags):** `kickHit`, `snareHit`, `hihatHit` — 1 on the tick a hit lands, via `OnsetDetector` (energy-flux with adaptive mean+σ threshold, silence gate, refractory period; tuned by `advanced.onset`)
- **Spectral:** `centroid` (0–1 of Nyquist), `centroidHz`, `flux` (mean positive bin change), `rms` (time-domain)
- **Beats:** `eighth` … `octuple` via the beat grid (see below)
- **Volume:** amplitude-based or average, with threshold

**BPM subsystem:** `realtime-bpm-analyzer` v6 streams through an AudioWorklet (worklet module inlined as a blob URL — no asset setup; dev-server CSP already allows `blob:` workers). The analyzer taps the same `MediaStreamAudioSourceNode` as the analyser chain, uses `liveInput` (the stream's audio track) so dropped audio reads as silence instead of inflating tempo, and feeds `metrics.bpm` (rounded) + an internal exact tempo. `beat()` schedules subdivision flags on an **absolute-time grid** (`anchor + count × sixteenth`, re-anchored on tempo change) so timer latency never accumulates as drift; the full cycle is 128 sixteenths (octuple).

**Disposal:** unsubscribes the BPM reading, stops the analyzer worklet, clears interval/timeout, then calls the resource's dispose callback.

**Public surface:** `metrics`, `waveformData`, `frequency.{list,data,volume}`, `getFrequencyVolume(freq | start, end)`, `map()`, `onUpdated` (RxJS Subject, emits after every tick), `bpmAnalyzer`.

## AudioMapping

[mapping/AudioMapping.ts](src/mapping/AudioMapping.ts) — `AudioMapping.map(analyser, array|length, options)`: assigns frequency bins to elements of an arbitrary array, then `volume(index)` reads per-element loudness.

Strategies ([mapping/AudioMapping.options.ts](src/mapping/AudioMapping.options.ts)):

- `normal` — 1:1 index mapping
- `shuffle` — randomized assignment
- `group` — elements sharing `groupProperty` value map to consecutive bins

Modes: `frequency` | `waveform`; flags: `reverse`, `reverseGroups`, `firstFrequencyOnly`. `volume()` auto-revalidates: if the analyser's bin layout or the mapped array's length changed, the bin assignment is rebuilt before reading (unmapped indexes read 0). `validate()` remains for explicitly checking against a *different* analyser/array/options combination.

## Drawing utilities

- [AudioDraw.ts](src/AudioDraw.ts) — static `waveform(context, audio, …)` and `spectrum(context, audio, …)` renderers using core's `applyStyle`/`applyStrokeStyle`; per-bar dynamic styling supported.
- [AudioResponse.ts](src/AudioResponse.ts) — `applyAudioResponse(context, audio, opts)`: maps a chosen metric to canvas transforms (scale, rotate, opacity, translate) via core's `mapRange`; non-finite metric values are guarded.

## Options & UI bindings

All tunables live in `*.options.ts` as `type + defaults + SketchPaths`. The plugin paths expose discrete ranges to Tweakpane: `binCount` (32–8192 powers of two), `interval` (≤1000 ms), advanced node settings (smoothing, dB range, frequency filters, contrast), onset tuning (`sensitivity`, `refractoryMs`, `minEnergy`), and mapping mode/strategy. The `bpm` boolean (default true) toggles the BPM worklet.

## Gotchas

- The manual interval is not tied to the render loop — metrics update independently of frames (by design).
- Beat flags stay raised for one full sixteenth-tick, not one frame — two consecutive renders can both see `quarter == 1`.
- Hit flags (`kickHit` etc.) are only meaningful at the analysis interval; at `interval: 50` a hit is visible for ~50 ms.
- `boolean | number` metric typing is intentional (metrics may express active/inactive) — don't narrow it.
- Depends only on `@igrajs/core` + `realtime-bpm-analyzer` — keep it that way.
- Tests: `pnpm test` in this package; pure logic only (no Web Audio mocks). Run it before committing analyser/mapping changes.

Real usage exemplars: `sketches/src/sketches/emergent/`, `sketches/src/sacred/` (group-strategy mapping per petal set).

Known bugs and improvement plan: [IMPROVEMENTS.md](IMPROVEMENTS.md).
