import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { SketchSettings } from '@igrajs/core/types/sketch';

export type ThreeSettings = SketchSettings<{ audio: AudioAnalysisPlugin }> & {
  scale?: number;
  x?: number;
  y?: number;
};

export const ThreeSettings: ThreeSettings = {
  name: 'Vector',
  scale: 0,
  x: 0,
  y: 0,
};
