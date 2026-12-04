# @igrajs/audio

Audio-analysis plugin for **IGRAjs**. Turns a microphone or audio file into sketch-ready metrics: volume, frequency regions, instrument bands with onset (hit) detection, realtime BPM with beat-grid flags, spectral features (brightness/flux/RMS), waveform/spectrum data — plus helpers to map audio onto arrays of things and draw it all.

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
| `metrics.kick / snare / hihat / bass / melody / presence` | Instrument band energies (0–1) |
| `metrics.kickHit / snareHit / hihatHit` | Onset flags — 1 on the tick a hit lands (adaptive flux detection) |
| `metrics.bpm` + beat flags (`eighth`…`octuple`) | Realtime BPM (`realtime-bpm-analyzer`) + drift-free beat grid |
| `metrics.centroid / centroidHz / flux / rms` | Spectral brightness, transient energy, RMS loudness |
| `waveformData` | Normalized time-domain samples |
| `frequency.list / data / volume` | FFT bins, raw data, per-bin volume |
| `onUpdated` | RxJS `Subject` emitting after every analysis tick |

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
- `bpm` — toggle realtime BPM detection (default `true`)
- `advanced` — smoothing, decibel range, high/low-pass frequency bounds, volume mode
- `advanced.onset` — hit-detection tuning: `sensitivity`, `refractoryMs`, `minEnergy`
- `mapping` — default `AudioMapping` options

## Development (this repo)

```bash
pnpm run build   # SWC transpile to dist/ (no type checking)
pnpm run watch   # tsc -w type-watch
pnpm test        # vitest unit suite (DSP math, onset detection, mapping)
```

## Documentation

- [AGENTS.md](AGENTS.md) — full architecture deep-dive
- [IMPROVEMENTS.md](IMPROVEMENTS.md) — findings log and remaining improvement plan
- Core framework: [../core/README.md](../core/README.md)
