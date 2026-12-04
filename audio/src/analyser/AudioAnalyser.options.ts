import { PluginOptions } from '@igrajs/core/internal/types/plugins/index.js';
import { OnsetDetectorOptions } from './features.js';

export type AudioAnalyserOptions = PluginOptions & {
  frequency?: boolean;
  waveform?: boolean;
  /** Enable realtime BPM detection (AudioWorklet-based) */
  bpm?: boolean;
  interval?: number;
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
    /** Tuning for the per-instrument hit (onset) detectors */
    onset?: OnsetDetectorOptions;
    smoothingTimeConstant?: number;
  };
};

export const AudioAnalyserOptions: AudioAnalyserOptions = {
  ...PluginOptions,
  frequency: true,
  waveform: true,
  bpm: true,
  interval: 50,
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
    volume: {
      algorithm: 'amplitude',
      threshold: 0,
    },
    onset: { ...OnsetDetectorOptions },
  },
};
