# @igrajs/audio — Improvement List

Original findings from the 2026-10-24 architecture pass; overhauled 2026-12-04 — most items below were fixed in the analysis-overhaul commit series (see `git log --grep=audio`). Tags: severity 🔴 high / 🟡 medium / 🟢 low · effort **S** <1h, **M** hours, **L** days.

## ✅ Resolved (2026-12-04 overhaul)

| Item | Resolution |
| --- | --- |
| Inverted `guitarHigh` range; drums always 0/NaN | Instrument model replaced entirely: `kick/snare/hihat/bass/melody/presence` bands + `kickHit/snareHit/hihatHit` onset flags |
| `getFrequencyVolume` end-bin resolved against start (empty slice → NaN) | Fixed; empty slices guard to 0; covered by regression tests |
| `frequency.volume` keyed by floored Hz while `frequency.list` holds floats | Keys now match `frequency.list` exactly |
| Multi-range drums last-wins | Loudest band wins |
| `onUpdated` never fired | Emits after every `update()` tick |
| `AudioResponse` relied on `Number.prototype.map` extension | Uses core `mapRange` directly; non-finite values guarded |
| `AudioDraw.waveform` double-normalized (`/255` on 0–1 data) | Fixed; `waveform` is now `static` like `spectrum` |
| `AudioMapping` defaults overwrote user options and mutated the caller (`_.merge(options, defaults)`) | `d()` merge — user wins, caller untouched; regression-tested |
| Manual `validate()` requirement / stale mappings | `volume()` auto-revalidates on bin-layout or array-length change |
| MediaRecorder + `web-audio-beat-detector` BPM pipeline (10s+ lag, unhandled decode rejections, dispose hazards) | Replaced with `realtime-bpm-analyzer` v6 AudioWorklet streaming (`liveInput` clock correction); clean disposal |
| `beat()` setTimeout drift + 64-reset making octuple == quadruple | Absolute-time beat grid (anchor + count × sixteenth), re-anchors on tempo change, true 128-sixteenth cycle |
| Per-tick allocations (`Uint8Array` + `Array.from().map()` + volume-object rebuild) | Buffers preallocated in `init()`, all updates in place |
| No tests | `vitest` suite (`pnpm test`): DSP features, onset detector, bin lookup, mapping strategies |
| *(core)* `mapRange` clamp broke descending output ranges | Fixed in `core/src/math/range.ts`; found by the mapping tests |

Also added: spectral features (`centroid`/`centroidHz`/`flux`/`rms`) via pure helpers in [src/analyser/features.ts](src/analyser/features.ts).

**Breaking changes shipped:** `metrics.guitarLow/Mid/High` removed (were dead); `detectBPMInterval` option removed (`bpm: boolean` added); `AudioDraw.waveform` is static now. No sketch consumed any of these.

## 📋 Remaining

| # | Item | Sev | Effort |
| --- | --- | --- | --- |
| 1 | **Monolithic `AudioAnalyser`** — node chain, metrics, BPM wiring and beat grid still live in one class; `features.ts` extraction was the first step. Candidate next split: beat grid + BPM wiring into `analyser/BeatTracker.ts` | 🟢 | M |
| 2 | **Update contract vs. `@igrajs/body`** — audio deliberately keeps its own `setInterval` (owner decision: the analyser is not a renderer). If a shared contract is ever wanted, define an `Updatable` interface in core rather than forcing `Renderer` | 🟢 | M |
| 3 | **Types scattered** — metric/option types live inside `.options.ts` and class files; consider `AudioAnalyser.types.ts` (body does this with `Observer`) | 🟢 | S |
| 4 | **Naming** — `AudioPlugin.ts` vs body's `BodyRecognition.plugin.ts`: pick one convention across plugins | 🟢 | S |
| 5 | **Undocumented perf caching** — `_closestFreqCache` for bin lookup is deliberate; comment it or it will look accidental | 🟢 | S |
| 6 | **Beat-grid phase** — subdivisions are tempo-accurate but not phase-aligned to real beats; `realtime-bpm-analyzer` emits a `kick` event (`contextTime`, `strength`) that could anchor the grid to actual downbeats | 🟡 | M |
