# @igrajs/audio

Audio-analysis plugin for **IGRAjs**. Turns a microphone or audio file into sketch-ready metrics: volume, frequency regions, drum detection, BPM-synchronized beats, waveform/spectrum data — plus helpers to map audio onto arrays of things and draw it all.

## Install

```bash
pnpm add @igrajs/audio
```

Requires `@igrajs/core` (peer workspace package).

## Usage in a sketch

```ts
import { sketch } from '@igrajs/core';
import { AudioPlugin } from '@igrajs/audio';

export default sketch(
  {
    name: 'Reactive Sketch',
    resources: {
      audio: { source: 'microphone' },        // or { url: ASSETS.audio['track.mp3'] }
    },
    plugins: { audio: AudioPlugin },
  },
  () => ({
    render: ({ audio }) => {
      const { volume, low, mid, high, bpm } = audio.metrics;
      // …draw with live audio metrics
    },
  }),
);
```

## What you get (`props.audio` → `AudioAnalyser`)

| Field | Contents |
| --- | --- |
| `metrics.volume` | Overall loudness 0–1 (amplitude or average, configurable) |
| `metrics.low / mid / high / lowNmid / midNhi / all` | Frequency-region energies |
| `metrics.kick / snare / guitarLow…` | Drum-band detection |
| `metrics.bpm` + beat flags (`eighth`…`octuple`) | Beat tracking via `web-audio-beat-detector` |
| `waveformData` | Normalized time-domain samples |
| `frequency.list / data / volume` | FFT bins, raw data, per-bin volume |

## Mapping audio onto arrays

```ts
import { AudioMapping } from '@igrajs/audio';

const mapping = AudioMapping.map(audio, particles, {
  strategy: 'group',           // 'normal' | 'shuffle' | 'group'
  groupProperty: 'circle',     // group elements by a shared property
  mode: 'frequency',
});

const v = mapping.volume(particleIndex); // per-element loudness
```

## Drawing helpers

```ts
import { AudioDraw, applyAudioResponse } from '@igrajs/audio';

AudioDraw.spectrum(context, audio, width, height);
AudioDraw.waveform(context, audio, x, y, width, height);
applyAudioResponse(context, audio, { by: 'volume', scale: 0.2, opacity: true });
```

## Key options

All options are live-tunable from the sketch pane (Tweakpane):

- `binCount` — FFT size, 32–8192 (default 2048)
- `interval` — analysis update rate in ms (default 50)
- `detectBPMInterval` — BPM re-capture cadence (default 30 000)
- `advanced` — smoothing, decibel range, high/low-pass frequency bounds, volume mode
- `mapping` — default `AudioMapping` options

## Development (this repo)

```bash
pnpm run build   # SWC transpile to dist/ (no type checking)
pnpm run watch   # tsc -w type-watch
```

## Documentation

- [AGENTS.md](AGENTS.md) — full architecture deep-dive
- [IMPROVEMENTS.md](IMPROVEMENTS.md) — known bugs (incl. a dead drum metric) and improvement plan
- Core framework: [../core/README.md](../core/README.md)
