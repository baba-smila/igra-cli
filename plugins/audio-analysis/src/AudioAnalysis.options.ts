import { AudioAnalyserOptions } from './analyser/index.js';
import { IgraPluginOptions } from '@core/index.js';
import { AudioMappingOptions } from './mapping/index.js';
import { AudioResourceOptions } from '@core/resources/audio/index.js';
import { d } from '@core/defaults.js';

export type AudioAnalysisOptions = IgraPluginOptions &
  AudioResourceOptions & {
    analysis?: AudioAnalyserOptions;
    mapping?: AudioMappingOptions;
  };

export const AudioAnalysisOptions: AudioAnalysisOptions = {
  ...d(AudioResourceOptions),
  analysis: d(AudioAnalyserOptions),
  mapping: d(AudioMappingOptions),
};
