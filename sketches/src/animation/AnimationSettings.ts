import { AudioResource, VideoResource } from '@core/resources';
import { SketchSettings } from '@core/types';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { AnimationScene, AnimationSceneDefaults } from './AnimationScene';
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
    power?: number;
    cursor?: CursorOptions;
  };
  beat?: CursorOptions;
  scenes: AnimationScene[];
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
    power: 5,
    cursor: {
      render: true,
      size: 5,
      color: 'rgba(255, 255, 255, 0.5)',
    },
  },
  beat: {
    render: true,
    size: 30,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  scenes: [d(AnimationSceneDefaults)],
};
