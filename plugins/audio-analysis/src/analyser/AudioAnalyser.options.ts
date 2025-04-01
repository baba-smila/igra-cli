import { PluginOptions } from '@igrajs/core/internal/types/plugins/PluginOptions.js';

export type AudioAnalyserOptions = PluginOptions & {
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  bpmInterval?: number;
  binCount?: number;
  advanced?: {
    smoothingTimeConstant?: number;
    minDecibel?: number;
    maxDecibel?: number;
    minFrequency?: number;
    maxFrequency?: number;
    contrastIntensity?: number;
    volumeAlgorithm?: 'amplitude' | 'average';
  };
};

export const AudioAnalyserOptions: AudioAnalyserOptions = {
  ...PluginOptions,
  frequency: true,
  waveform: true,
  interval: 50,
  bpmInterval: 5000,
  binCount: 256,
  advanced: {
    smoothingTimeConstant: 0.8,
    minDecibel: -100,
    maxDecibel: -30,
    minFrequency: 0,
    maxFrequency: 20000,
    contrastIntensity: 0,
    volumeAlgorithm: 'amplitude',
  },
};
