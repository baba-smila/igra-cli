import {
  AudioAnalyserMetricsKeys,
  AudioResponse,
} from '@igrajs/audio-analysis';
import { Filter } from '@igrajs/core/art/style';
import { d } from '@igrajs/core/defaults';
import { Scale, VectorParam } from '@igrajs/core/math';
import { VideoResourceOptions } from '@igrajs/core/resources';
import { POVOptions } from './Animation.types';

export type LayerOptions = {
  name?: string;
  type?: 'video' | 'image';
  file?: string;
  visible?: boolean;
  width?: number;
  height?: number;
  mute?: boolean;
  pov?: POVOptions;
  mirror?: boolean;
  scale?: Scale;
  repeat?: 'x' | 'y' | 'xy';
  opacity?: number;
  behavior?: LayerBehavior;
  position?: LayerPosition;
  offset?: VectorParam;
  filter?: Filter;
  audioResponse?: AudioResponse;
  video?: VideoResourceOptions;
};

export const LayerOptions: LayerOptions = {
  name: null,
  type: 'video',
  visible: true,
  mute: true,
  filter: d(Filter),
};

export type LayerPosition =
  | 'center'
  | [number | 'left' | 'right' | 'center', number | 'top' | 'bottom' | 'middle']
  | LayerRandomPosition;

export type LayerBehavior = {
  enable?: boolean;
  move?: 'left' | 'right' | 'up' | 'down';
  speed?: number;
};

export type LayerRandomPosition = {
  duration?: number;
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
