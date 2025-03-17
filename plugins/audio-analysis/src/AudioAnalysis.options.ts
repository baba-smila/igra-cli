import { AudioAnalyserOptions } from './analyser/index.js';
import { AudioMappingOptions } from './mapping/index.js';
import { AudioResourceOptions } from '@core/resources/audio/index.js';
import { d } from '@core/defaults.js';
import { PluginOptions } from '@core/internal/types/plugins/index.js';

export type AudioAnalysisOptions = PluginOptions & {
  analysis?: AudioAnalyserOptions;
  mapping?: AudioMappingOptions;
};

export const AudioAnalysisOptions: AudioAnalysisOptions = {
  analysis: d(AudioAnalyserOptions),
  mapping: d(AudioMappingOptions),
};
