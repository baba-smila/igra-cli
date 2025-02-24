import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { IgraPluginSettings, SketchSettings } from '@core';

export type ThreeSettings = SketchSettings &
  IgraPluginSettings<{ audio: AudioAnalysisPlugin }> & {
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
