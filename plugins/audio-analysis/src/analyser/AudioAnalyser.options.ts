import { PluginOptions } from '@igrajs/core/internal/types/plugins/index.js';

export type AudioAnalyserOptions = PluginOptions & {
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  detectBPMInterval?: number;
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
  detectBPMInterval: 30000,
  binCount: 2048,
  advanced: {
    smoothingTimeConstant: 0.8,
    minDecibel: -100,
    maxDecibel: -30,
    minFrequency: 0,
    maxFrequency: 10000,
    contrastIntensity: 0,
    volumeAlgorithm: 'amplitude',
  },
};
