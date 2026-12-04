import { sketch } from '@igrajs/core';
import { AudioPlugin, applyAudioResponse } from '@igrajs/audio';
import type { AudioMapping, AudioResponse } from '@igrajs/audio';
import { AudioResource } from '@igrajs/core/resources/audio/index.js';
import { clamp, lerp } from '@igrajs/core/math/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

interface ResonanceSettings extends SketchSettings<
  { audio: AudioPlugin },
  { audio: AudioResource }
> {
  segments: number;
  trail: number;
  hue: { base: number; spread: number; drift: number; centroidShift: number };
  response: AudioResponse;
  show: {
    core: boolean;
    waveform: boolean;
    mandala: boolean;
    beats: boolean;
    instruments: boolean;
    regions: boolean;
    hud: boolean;
  };
}

const TAU = Math.PI * 2;
const INSTRUMENTS = ['kick', 'snare', 'hihat', 'bass', 'melody', 'presence'] as const;
const HITS = { kick: 'kickHit', snare: 'snareHit', hihat: 'hihatHit' } as const;
const BEATS = ['eighth', 'quarter', 'half', 'whole', 'double', 'quadruple', 'octuple'] as const;
const REGIONS = ['loLow', 'hiLow', 'loMid', 'hiMid', 'loHi', 'hiHi'] as const;

type Shockwave = { x: number; y: number; radius: number; hue: number; alpha: number };

const settings: ResonanceSettings = {
  name: 'Resonance | Audio Showcase',
  animate: true,
  segments: 220,
  trail: 0.16,
  hue: { base: 205, spread: 150, drift: 4, centroidShift: 120 },
  response: { enable: true, by: 'rms', scale: 0.5 },
  show: {
    core: true,
    waveform: true,
    mandala: true,
    beats: true,
    instruments: true,
    regions: true,
    hud: true,
  },
  resources: {
    audio: {
      source: 'microphone',
      // Default sampleRate (8192) caps analysis at 4kHz — hihat/presence need the full band
      sampleRate: 48000,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  },
  plugins: {
    audio: {
      bpm: true,
      interval: 33,
      binCount: 2048,
      advanced: {
        smoothingTimeConstant: 0.8,
        // No band-pass — the mandala shows the whole spectrum
        frequency: { min: 0, max: 0 },
      },
    },
  },
};

export default sketch(
  settings,
  ({ settings }) => {
    let mapping: AudioMapping;
    let mappedSegments = 0;
    let tickSub: { unsubscribe(): void };
    let ticks = 0;
    let tickRate = 0;
    let tickStamp = 0;
    let frame = 0;

    const smooth = { volume: 0, rms: 0, flux: 0, centroid: 0, low: 0, mid: 0, high: 0, core: 0 };
    const bands = Object.fromEntries(INSTRUMENTS.map((name) => [name, 0])) as Record<
      (typeof INSTRUMENTS)[number],
      number
    >;
    const beatPulse = Object.fromEntries(BEATS.map((name) => [name, 0])) as Record<
      (typeof BEATS)[number],
      number
    >;
    const prevBeat = { ...beatPulse };
    const prevHit = { kick: 0, snare: 0, hihat: 0 };
    const waves: Shockwave[] = [];

    // Fast attack, slow release — keeps hits snappy and decays smooth
    const follow = (current: number, target: number, dt: number, attack = 18, release = 5) =>
      lerp(current, target, 1 - Math.exp(-dt * (target > current ? attack : release)));

    return {
      render: ({ d2, context, width, height, time, deltaTime, audio }) => {
        const dt = deltaTime || 1 / 60;
        const { show, hue } = settings;

        // Own trail fade instead of settings.background — flux sharpens the decay
        frame++;
        d2.fillStyle =
          frame === 1
            ? 'rgba(4, 6, 12, 1)'
            : `rgba(4, 6, 12, ${clamp(settings.trail + smooth.flux * 1.5, 0.05, 0.5)})`;
        d2.fillRect(0, 0, width, height);

        if (!audio) {
          d2.save();
          d2.font = '11px monospace';
          d2.fillStyle = 'rgba(255, 255, 255, 0.45)';
          d2.fillText('waiting for microphone…', 16, height - 18);
          d2.restore();
          return;
        }

        tickSub ??= audio.onUpdated.subscribe(() => ticks++);
        if (time - tickStamp >= 1) {
          tickRate = Math.round(ticks / (time - tickStamp));
          ticks = 0;
          tickStamp = time;
        }

        const metric = (key: keyof typeof audio.metrics) => {
          const value = Number(audio.metrics[key]);
          return Number.isFinite(value) ? value : 0;
        };

        smooth.volume = follow(smooth.volume, metric('volume'), dt);
        smooth.rms = follow(smooth.rms, metric('rms'), dt);
        smooth.flux = follow(smooth.flux, metric('flux'), dt, 30, 8);
        smooth.centroid = follow(smooth.centroid, metric('centroid'), dt, 10, 4);
        smooth.low = follow(smooth.low, metric('low'), dt);
        smooth.mid = follow(smooth.mid, metric('mid'), dt);
        smooth.high = follow(smooth.high, metric('high'), dt);
        smooth.core = follow(smooth.core, audio.getFrequencyVolume(25, 55), dt, 22, 7);
        for (const name of INSTRUMENTS) bands[name] = follow(bands[name], metric(name), dt, 25, 6);

        for (const name of BEATS) {
          const flag = metric(name);
          if (flag && !prevBeat[name]) beatPulse[name] = 1;
          prevBeat[name] = flag;
          beatPulse[name] *= Math.exp(-dt * 3.5);
        }

        const R = Math.min(width, height) * 0.46;
        const hueBase =
          (hue.base + time * hue.drift + smooth.centroid * hue.centroidShift + 360) % 360;

        d2.save();
        d2.translate(width / 2, height / 2);
        applyAudioResponse(context, audio, settings.response);

        if (show.core) {
          const radius = R * (0.12 + smooth.core * 0.12 + smooth.low * 0.05);
          const glow = d2.createRadialGradient(0, 0, 0, 0, 0, radius * 2);
          glow.addColorStop(0, `hsla(${hueBase}, 90%, 65%, ${0.25 + smooth.core * 0.55})`);
          glow.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
          d2.fillStyle = glow;
          d2.beginPath();
          d2.arc(0, 0, radius * 2, 0, TAU);
          d2.fill();

          // The heartbeat — detected tempo, dead center
          const { bpm } = audio.metrics;
          d2.font = `100 ${Math.round(R * 0.12)}px monospace`;
          d2.textAlign = 'center';
          d2.textBaseline = 'middle';
          d2.fillStyle = `hsla(${hueBase}, 30%, 92%, ${0.3 + beatPulse.quarter * 0.55})`;
          d2.fillText(bpm ? String(Math.round(bpm)) : '·', 0, 0);
        }

        if (show.waveform && audio.waveformData.length) {
          const data = audio.waveformData;
          const ring = R * 0.24;
          const amp = R * 0.085 * (1 + smooth.rms * 2);
          const step = Math.max(1, Math.floor(data.length / 256));

          d2.beginPath();
          for (let i = 0; i < data.length; i += step) {
            const angle = (i / data.length) * TAU - Math.PI / 2;
            const radius = ring + (data[i] - 0.5) * amp * 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) d2.moveTo(x, y);
            else d2.lineTo(x, y);
          }
          d2.closePath();
          d2.strokeStyle = `hsla(${(hueBase + 30) % 360}, 70%, 75%, ${0.2 + smooth.volume * 0.6})`;
          d2.lineWidth = 1.5;
          d2.stroke();
        }

        if (show.mandala) {
          if (!mapping || mappedSegments !== settings.segments) {
            mapping = audio.map(settings.segments, { firstFrequencyOnly: false });
            mappedSegments = settings.segments;
          }

          const inner = R * 0.3;
          const span = R * 0.36;

          d2.lineCap = 'round';
          d2.lineWidth = Math.max(1, (Math.PI * inner) / settings.segments);
          for (let i = 0; i < settings.segments; i++) {
            const t = i / (settings.segments - 1);
            const volume = Math.pow(mapping.volume(i), 0.8);
            if (volume < 0.01) continue;

            const length = volume * span * (1 + smooth.mid * 0.4);
            const spokeHue = (hueBase + t * hue.spread) % 360;
            d2.strokeStyle = `hsla(${spokeHue}, 85%, ${55 + smooth.high * 30}%, ${0.25 + volume * 0.6})`;

            // Low frequencies at the top, mirrored left/right into a mandala
            const angle = t * Math.PI - Math.PI / 2;
            for (const spoke of [angle, Math.PI - angle]) {
              const cos = Math.cos(spoke);
              const sin = Math.sin(spoke);
              d2.beginPath();
              d2.moveTo(cos * inner, sin * inner);
              d2.lineTo(cos * (inner + length), sin * (inner + length));
              d2.stroke();
            }
          }
        }

        if (show.beats) {
          BEATS.forEach((name, i) => {
            const pulse = beatPulse[name];
            if (pulse < 0.02) return;

            d2.beginPath();
            d2.arc(0, 0, R * (0.68 + i * 0.025), 0, TAU);
            d2.strokeStyle = `hsla(${(hueBase + i * 8) % 360}, 60%, 70%, ${pulse * 0.45})`;
            d2.lineWidth = 1 + pulse * 2;
            d2.stroke();
          });
        }

        if (show.instruments) {
          const orbit = R * 0.84;
          const spin = time * 0.03 * TAU - Math.PI / 2;

          d2.font = '10px monospace';
          d2.textAlign = 'center';
          d2.textBaseline = 'top';
          INSTRUMENTS.forEach((name, i) => {
            const angle = spin + (i / INSTRUMENTS.length) * TAU;
            const x = Math.cos(angle) * orbit;
            const y = Math.sin(angle) * orbit;
            const energy = bands[name];
            const orbHue = (hueBase + i * 22) % 360;
            const radius = R * (0.012 + energy * 0.055);

            d2.beginPath();
            d2.arc(x, y, radius, 0, TAU);
            d2.fillStyle = `hsla(${orbHue}, 85%, 62%, ${0.2 + energy * 0.7})`;
            d2.fill();
            d2.fillStyle = `hsla(${orbHue}, 40%, 85%, ${0.3 + energy * 0.5})`;
            d2.fillText(name, x, y + radius + 6);

            // Onset flags ripple a shockwave out of their orb
            const hitKey = HITS[name as keyof typeof HITS];
            if (hitKey) {
              const hit = metric(hitKey);
              if (hit && !prevHit[name]) waves.push({ x, y, radius, hue: orbHue, alpha: 0.9 });
              prevHit[name] = hit;
            }
          });
        }

        for (let i = waves.length - 1; i >= 0; i--) {
          const wave = waves[i];
          wave.radius += dt * R * 1.4;
          wave.alpha *= Math.exp(-dt * 2.4);
          if (wave.alpha < 0.02) {
            waves.splice(i, 1);
            continue;
          }

          d2.beginPath();
          d2.arc(wave.x, wave.y, wave.radius, 0, TAU);
          d2.strokeStyle = `hsla(${wave.hue}, 80%, 70%, ${wave.alpha})`;
          d2.lineWidth = 2;
          d2.stroke();
        }

        if (show.regions) {
          const rim = R * 0.95;
          const sector = TAU / REGIONS.length;
          const gap = 0.05;

          REGIONS.forEach((name, i) => {
            const volume = metric(name);
            const start = i * sector - Math.PI / 2 + gap;

            d2.beginPath();
            d2.arc(0, 0, rim, start, start + sector - gap * 2);
            d2.strokeStyle = `hsla(${(hueBase + (i / REGIONS.length) * hue.spread) % 360}, 75%, 60%, ${0.12 + volume * 0.8})`;
            d2.lineWidth = 2 + volume * 10;
            d2.stroke();
          });
        }

        d2.restore();

        if (show.hud) {
          const { metrics } = audio;

          d2.save();
          d2.font = '11px monospace';
          d2.fillStyle = 'rgba(255, 255, 255, 0.45)';
          d2.fillText(
            `bpm ${metrics.bpm ? Math.round(metrics.bpm) : '—'}   centroid ${Math.round(metrics.centroidHz)}hz   flux ${metrics.flux.toFixed(3)}   rms ${metrics.rms.toFixed(3)}   vol ${metrics.volume.toFixed(3)}`,
            16,
            height - 34,
          );
          d2.fillText(
            `low ${Number(metrics.low).toFixed(2)}   mid ${Number(metrics.mid).toFixed(2)}   high ${Number(metrics.high).toFixed(2)}   analysis ${tickRate}/s`,
            16,
            height - 18,
          );
          d2.restore();
        }
      },
      clean: () => tickSub?.unsubscribe(),
    };
  },
  {
    resources: {
      audio: AudioResource,
    },
    plugins: {
      audio: AudioPlugin,
    },
  },
);
