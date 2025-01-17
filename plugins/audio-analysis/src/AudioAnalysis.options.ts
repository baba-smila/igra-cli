import { AudioAnalyserOptions } from './analyser/index.js';
import { PluginOptions } from '@igrajs/core/index.js';
import { AudioMappingOptions } from './mapping/index.js';
import { AudioResourceOptions } from '@igrajs/base/resources/audio/index.js';
import { d } from '@igrajs/base/defaults.js';

export const AudioAnalysisOptions: AudioAnalysisOptions = {
  ...d(AudioResourceOptions),
  analysis: d(AudioAnalyserOptions),
  mapping: d(AudioMappingOptions),
};

export type AudioAnalysisOptions = PluginOptions &
  AudioResourceOptions & {
    analysis?: AudioAnalyserOptions;
    mapping?: AudioMappingOptions;
  };
