import { AudioAnalyserMetricsKeys } from '@igrajs/audio-analysis';

export type LayerAudioResponse = {
  enable?: boolean;
  by?: AudioAnalyserMetricsKeys;
  invert?: boolean;
  scale?: number;
  rotate?: number;
  translateX?: number;
  translateY?: number;
  opacity?: number;
};

export type LayerRandomPosition = {
  // On which axis to randomize the placement
  axis?: 'x' | 'y' | 'xy';
  // Whether to randomize the placement inside the canvas, considering the dimensions of the graphic
  allowExit?: boolean | number;
  // Limit the random placement to a specific range
  range?: {
    x?: [number, number];
    y?: [number, number];
  };
  audio?: {
    by?: AudioAnalyserMetricsKeys;
    invert?: boolean;
  };
};
