import { AudioAnalyserOptions } from '@sacredjs/audio-analysis/analyser';
import { PluginOptions } from '@sacredjs/frontend/sketch/plugins';
import d from '@sacredjs/common/default';

export type AudioAnalysisSource = 'microphone' | 'system' | 'file';
export const AudioAnalysisSource: AudioAnalysisSource[] = [
  'microphone',
  'system',
  'file',
];

export const AudioAnalysisOptions: AudioAnalysisOptions = {
  ...d(AudioAnalyserOptions),
  enabled: true,
  source: 'microphone',
  file: '',
};

export type AudioAnalysisOptions = PluginOptions &
  AudioAnalyserOptions & {
    source?: AudioAnalysisSource;
    file?: string;
  };
