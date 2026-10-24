# @igrajs/audio — Improvement List

Findings from a full architecture pass (2026-10-24). Verified against source. Tags: severity 🔴 high / 🟡 medium / 🟢 low · effort **S** <1h, **M** hours, **L** days.

## 🐛 Bugs

| # | Item | Location | Sev | Effort |
| --- | --- | --- | --- | --- |
| 1 | **Inverted `guitarHigh` frequency range** — `guitarHigh: [[500, 100]]` has start > end, so the range matches nothing and the drum metric always reads 0. Almost certainly meant `[5000, 10000]` | [src/analyser/AudioAnalyser.ts:81](src/analyser/AudioAnalyser.ts#L81) | 🔴 | S |
| 2 | **`onUpdated` never fires** — public RxJS `Subject<void>` is advertised but the only `.next()` call is commented out (line 418). Consumers subscribing to it wait forever. Either emit in `update()` or delete the field | [src/analyser/AudioAnalyser.ts:124](src/analyser/AudioAnalyser.ts#L124), [:418](src/analyser/AudioAnalyser.ts#L418) | 🟡 | S |
| 3 | **`value.map()` on a raw number** — works only because core's prototype extensions happen to be loaded first; breaks silently (NaN) or loudly (TypeError) if load order changes or value isn't a finite number. Import a real `map`/`lerp` helper from core math instead | [src/AudioResponse.ts:31](src/AudioResponse.ts#L31) | 🟡 | S |
| 4 | **`convertBlobToAudioBuffer()`** resolves implicitly without error handling — a failed decode rejects unhandled during BPM capture | [src/analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts) | 🟡 | S |
| 5 | **Dispose-order hazard** — `AudioAnalyser` holds `_disposeResource` separately from media-recorder cleanup; if the resource is disposed elsewhere first, the recorder/intervals can leak | [src/analyser/AudioAnalyser.ts](src/analyser/AudioAnalyser.ts) | 🟡 | M |

## 🏛️ Architecture

| # | Item | Sev | Effort |
| --- | --- | --- | --- |
| 1 | **Inconsistent update contract vs. `@igrajs/body`** — audio uses a manual `setInterval` in `init()`; body uses core's `Renderer` base class with auto-interval `render()`. Consumers can't tell when data refreshes without reading source. Standardize on `Renderer` (recommended) or define an explicit `Updatable` contract in core | 🟡 | M |
| 2 | **Monolithic `AudioAnalyser`** — node chain setup, waveform/frequency extraction, region metrics, drum detection, BPM capture/scheduling, and disposal all in one class. Split BPM into its own module (mirrors body's PoseDetection/BodySegmentation split) | 🟡 | M |
| 3 | **`beat()` magic numbers** — 7 subdivision levels with hardcoded multiples and an unexplained 64-reset on octuple; no comment on timing accuracy vs. interval drift | 🟢 | S |
| 4 | **`AudioMapping` cache validity is manual** — callers must know to call `validate()`; a stale mapping after `binCount` change silently reads wrong bins | 🟢 | S |

## 🔧 DX & Tooling

| # | Item | Sev | Effort |
| --- | --- | --- | --- |
| 1 | **No tests** — drum ranges, mapping strategies, and metric math are exactly the kind of pure logic that's cheap to test | 🟡 | M |
| 2 | **Types scattered** — metric/option types live inside `.options.ts` and class files; consider `AudioAnalysis.types.ts` for the metrics model (body does this with `Observer`) | 🟢 | S |
| 3 | **Naming** — `AudioPlugin.ts` vs body's `BodyRecognition.plugin.ts`: pick one convention across plugins | 🟢 | S |
| 4 | **Undocumented perf caching** — closest-frequency cache for drum detection is a deliberate optimization; add a comment or it will look accidental | 🟢 | S |

## Priority shortlist

1. Fix `guitarHigh` range (Bug-1) — one-line fix, restores a dead metric.
2. Resolve `onUpdated` (Bug-2) — either it works or it doesn't exist.
3. Decouple `AudioResponse` from prototype extensions (Bug-3) — removes a hidden cross-package load-order dependency.
