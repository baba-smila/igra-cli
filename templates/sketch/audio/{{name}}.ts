import { AudioPlugin } from '@igrajs/audio';
import { sketch } from '@igrajs/core';
import { AudioResource } from '@igrajs/core/resources/audio/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

interface AudioSketchSettings extends SketchSettings<
  { audio: AudioPlugin },
  { audio: AudioResource }
> {
  sensitivity: number;
}

const settings: AudioSketchSettings = {
  name: '{{name}}',
  animate: true,
  background: '#080814',
  sensitivity: 1,
  resources: {
    audio: {
      source: 'microphone',
      sampleRate: 48000,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  },
  plugins: {
    audio: {
      resource: 'audio',
      interval: 33,
      bpm: false,
    },
  },
};

export default sketch(
  settings,
  ({ width, height, d2, settings: sketchSettings, audio }) => {
    return () => {
      if (!d2 || !audio) {
        throw new Error('The audio plugin or 2D canvas context is unavailable.');
      }

      const { low = 0, mid = 0, high = 0 } = audio.metrics;
      const sensitivity = sketchSettings.sensitivity;
      const levels = [low, mid, high].map((level) =>
        Math.max(0, Math.min(1, Number(level) * sensitivity)),
      );

      d2.fillStyle = '#080814';
      d2.fillRect(0, 0, width, height);
      d2.save();
      d2.translate(width / 2, height / 2);
      d2.lineWidth = 2;

      levels.forEach((level, index) => {
        const radius = Math.min(width, height) * (0.12 + level * 0.25);
        d2.beginPath();
        d2.arc(0, 0, radius + index * 24, 0, Math.PI * 2);
        d2.strokeStyle = ['#ff4f87', '#8e7bff', '#45e0d0'][index];
        d2.globalAlpha = 0.45 + level * 0.55;
        d2.stroke();
      });

      d2.globalAlpha = 1;
      d2.fillStyle = '#fff';
      d2.font = '14px monospace';
      d2.textAlign = 'center';
      d2.fillText('AUDIO / MICROPHONE', 0, Math.min(height * 0.38, 220));
      d2.fillStyle = '#a9a7c7';
      d2.font = '12px monospace';
      d2.fillText('Allow microphone access to drive the rings', 0, Math.min(height * 0.38, 244));
      d2.fillText(
        `LOW ${levels[0].toFixed(2)}  MID ${levels[1].toFixed(2)}  HIGH ${levels[2].toFixed(2)}`,
        0,
        height * 0.38,
      );
      d2.restore();
    };
  },
  {
    plugins: { audio: AudioPlugin },
    resources: { audio: AudioResource },
    bindings: {
      sensitivity: { min: 0.1, max: 3, step: 0.1 },
    },
  },
);
