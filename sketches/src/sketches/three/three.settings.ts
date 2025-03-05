import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { SketchSettings } from '@core/types/sketch';

export type ThreeSettings = SketchSettings<{ audio: AudioAnalysisPlugin }> & {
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
};
