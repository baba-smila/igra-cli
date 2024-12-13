import { AudioAnalyserOptions } from './analyser';
import { PluginOptions } from '@sacredjs/frontend/sketch/plugins';
import { AudioMappingOptions } from './mapping';
import { AudioResourceOptions } from '@sacredjs/common/resources/audio';
import d from '@sacredjs/common/defaults';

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
