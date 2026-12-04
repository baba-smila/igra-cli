import { AudioPlugin } from '@igrajs/audio';
import { sketch } from '@igrajs/core';
import { AudioResource } from '@igrajs/core/resources/audio/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

// Settings type the audio plugin and the microphone resource used by it.
const settings: SketchSettings<{ audio: AudioPlugin }, { audio: AudioResource }> = {
  name: '{{name}}',
  animate: true,
  background: '#111',
  resources: {
    audio: { source: 'microphone' },
  },
  plugins: {
    audio: { resource: 'audio' },
  },
};

// width and height are canvas dimensions; d2 draws to the canvas; audio exposes microphone metrics.
export default sketch(
  settings,
  ({ width, height, d2, audio }) => {
    // This function runs once per frame; level is the current audio loudness (RMS).
    return () => {
      if (!d2 || !audio) throw new Error('Audio plugin or 2D canvas context is unavailable.');

      const level = Number(audio.metrics.rms ?? 0);

      d2.fillStyle = '#111';
      d2.fillRect(0, 0, width, height);
      d2.fillStyle = '#fff';
      d2.textAlign = 'center';
      d2.fillText(`Audio level: ${level.toFixed(2)}`, width / 2, height / 2);
    };
  },
  // Register the plugin and resource classes used by the settings above.
  { plugins: { audio: AudioPlugin }, resources: { audio: AudioResource } },
);
