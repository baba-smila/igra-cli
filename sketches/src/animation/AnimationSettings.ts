import { AudioResource, VideoResource } from '@core/resources';
import { SketchSettings } from '@core/types';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { Scene, SceneDefaults } from './Scene';
import { d } from '@core/defaults';
import { ColorParam } from '@core/art/style';

export type AnimationSettings = SketchSettings<
  {
    body: BodyRecognitionPlugin;
    audio: AudioAnalysisPlugin;
  },
  {
    camera: VideoResource;
    audio: AudioResource;
  }
> & {
  pov?: {
    enable?: boolean;
    mirror?: boolean;
    axis?: {
      x?: boolean;
      y?: boolean;
      z?: boolean;
    };
    render?: boolean;
    cursor?: CursorOptions;
    range?: number;
    distance?: number;
  };
  camera?: {
    render?: boolean;
    width?: number;
    position?: [number, number];
  };
  beat?: CursorOptions;
  scenes?: Scene[];
};

type CursorOptions = {
  render?: boolean;
  size?: number;
  color?: ColorParam;
};

export const AnimationSettings: AnimationSettings = {
  name: 'Animation',
  background: '#000000',
  pov: {
    enable: true,
    range: 10,
    distance: 100, // CM
    mirror: true,
    axis: {
      x: true,
      y: false,
      z: false,
    },
    cursor: {
      render: false,
      size: 5,
      color: 'rgba(255, 255, 255, 0.5)',
    },
  },
  camera: {
    position: [20, 20],
    width: 200,
  },
  beat: {
    render: true,
    size: 30,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  scenes: [d(SceneDefaults)],
};
