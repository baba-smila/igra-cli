import { AudioAnalyserOptions } from './analyser';
import { PluginOptions } from '@igrajs/core';
import { AudioMappingOptions } from './mapping';
import { AudioResourceOptions } from '@igrajs/common/resources/audio';
import { d } from'@igrajs/common/defaults';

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
