import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { PluginSettings, SketchSettings } from '@igrajs/core/types';

export type ThreeSettings = SketchSettings &
  PluginSettings<{ audio: AudioAnalysisPlugin }> & {
    three: {
      scale?: number;
      x?: number;
      y?: number;
    };
  };

export const ThreeSettings: ThreeSettings = {
  name: 'Vector',
  three: {
    scale: 0,
    x: 0,
    y: 0,
  },
  audio: {
    source: 'file',
    file: 'assets/audio/time.mp3',
  },
};
