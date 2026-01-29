import { toObject } from '@igrajs/core/array.js';
import { AudioAnalyserOptions } from './analyser/index.js';
import {
  AudioMappingMode,
  AudioMappingOptions,
  AudioMappingStrategy,
} from './mapping/index.js';
import { d } from '@igrajs/core/defaults.js';
import { PluginOptions } from '@igrajs/core/internal/types/plugins/index.js';
import { SketchPaths } from '@igrajs/core/types/sketch/SketchPaths.js';

export type AudioAnalysisOptions = PluginOptions &
  AudioAnalyserOptions & {
    mapping?: AudioMappingOptions;
  };

export const AudioAnalysisOptions: AudioAnalysisOptions = {
  ...AudioAnalyserOptions,
  mapping: d(AudioMappingOptions),
};

export const AudioAnalysisPluginOptionsPaths: SketchPaths<AudioAnalysisOptions> =
  {
    bindings: {
      resource: {
        options: null,
      },
      binCount: {
        options: toObject([32, 64, 128, 256, 512, 1024, 2048, 4096, 8192]),
      },
      interval: {
        max: 1000,
      },
      detectBPMInterval: {
        min: 1000,
        max: 10000,
      },
      advanced: {
        smoothingTimeConstant: {
          min: 0,
          max: 1,
          step: 0.01,
        },
        maxDecibel: {
          min: -100,
          max: 0,
        },
        minDecibel: {
          min: -100,
          max: 0,
        },
        minFrequency: {
          min: 0,
          max: 20000,
          step: 10,
        },
        maxFrequency: {
          min: 0,
          max: 20000,
          step: 10,
        },
        contrastIntensity: {
          min: 0,
          max: 1,
          step: 0.01,
        },
      },
      mapping: {
        mode: {
          options: toObject(AudioMappingMode),
        },
        strategy: {
          options: toObject(AudioMappingStrategy),
        },
      },
    },
  };
