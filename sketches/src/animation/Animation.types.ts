import { AudioResource, VideoResource } from '@igrajs/core/resources';
import { Axis, SketchSettings } from '@igrajs/core/types';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { d } from '@igrajs/core/defaults';
import { ColorParam } from '@igrajs/core/art/style';
import { SceneOptions } from './Scene.types';
import { LerpEasing } from '@igrajs/core/math';

export type AnimationSettings = SketchSettings<
  {
    body: BodyRecognitionPlugin;
    audio: AudioAnalysisPlugin;
  },
  {
    camera: VideoResource;
    audio: AudioResource;
  }
> &
  AnimationOptions;

export type POVOptions = {
  enable?: boolean;
  mirror?: boolean;
  axis?: Axis;
  range?: number;
  distance?: number;
};

export type TransitionOptions = {
  fade?: boolean;
  slide?: 'left' | 'right' | 'up' | 'down';
  zoom?: 'in' | 'out';
  duration?: number;
  easing?: LerpEasing;
};

export type AnimationOptions = {
  scenes: SceneOptions[];
  transition?: TransitionOptions;
  baseUrl?: string;
  background?: ColorParam;
  pov?: POVOptions & {
    render?: boolean;
    cursor?: CursorOptions;
  };
  camera?: {
    render?: boolean;
    width?: number;
    position?: [number, number];
  };
  beat?: CursorOptions;
};

export const AnimationOptions: AnimationOptions = {
  scenes: [d(SceneOptions)],
  baseUrl: 'assets/animation',
  pov: {
    enable: true,
    render: false,
    range: 10,
    distance: 200, // CM
    mirror: true,
    axis: 'x',
    cursor: {
      render: false,
      size: 5,
      color: 'rgba(255, 255, 255, 0.5)',
    },
  },
  camera: {
    render: false,
    position: [20, 20],
    width: 200,
  },
  beat: {
    render: true,
    size: 30,
    color: 'rgba(255, 255, 255, 0.5)',
  },
};

type CursorOptions = {
  render?: boolean;
  size?: number;
  color?: ColorParam;
};

export const AnimationSettings: AnimationSettings = {
  name: 'Animation',
  background: '#000000',
  ...d(AnimationOptions),
};
