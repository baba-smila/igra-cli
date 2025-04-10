import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { SketchSettings } from '@igrajs/core/types/sketch';

export type SVGSettings = SketchSettings<{ audio: AudioAnalysisPlugin }> & {
  svg: {
    width?: number;
    height?: number;
    scale?: number;
    x?: number;
    y?: number;
  };
};

export const SVGSettings: SVGSettings = {
  name: 'Vector',
  svg: {
    width: 0,
    height: 0,
    scale: 0,
    x: 0,
    y: 0,
  },
};
