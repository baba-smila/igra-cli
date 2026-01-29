import { PluginOptions } from '@igrajs/core/internal/types/plugins/index.js';

export type AudioAnalyserOptions = PluginOptions & {
  frequency?: boolean;
  waveform?: boolean;
  interval?: number;
  detectBPMInterval?: number;
  binCount?: number;
  advanced?: {
    decibel?: {
      min?: number;
      max?: number;
    };
    frequency?: {
      min: number;
      max?: number;
    };
    volume?: {
      algorithm?: 'amplitude' | 'average';
      threshold?: number;
    };
    smoothingTimeConstant?: number;
    contrastIntensity?: number;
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
    decibel: {
      min: -100,
      max: -30,
    },
    frequency: {
      min: 0,
      max: 10000,
    },
    contrastIntensity: 0,
    volume: {
      algorithm: 'amplitude',
      threshold: 0.05,
    },
  },
};
