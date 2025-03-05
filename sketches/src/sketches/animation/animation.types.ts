import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { SketchSettings } from '@core/types/sketch';

export type Settings = SketchSettings<{
  body: BodyRecognitionPlugin;
  audio: AudioAnalysisPlugin;
}> & {
  animation: {
    rythmScale?: number;
    perspective?: {
      strategy?: 'center' | 'average';
      exponent?: number;
      invert?: boolean;
    };
    layers: {
      distanceExponent?: number;
      count?: number;
      path?: string;
      options?: LayerOptions[];
    };
  };
};

export type LayerOptions = {
  offset?: [number, number];
  distance?: number;
  stick?: 'center' | 'top' | 'bottom';
};

// Defaults
export const Settings: Settings = {
  name: 'Animation',
  animation: {
    perspective: {
      strategy: 'center',
      exponent: 3,
      invert: true,
    },
    layers: {
      distanceExponent: 1,
      options: [
        {
          distance: 0,
          offset: [0, 0],
          stick: 'center',
        },
      ],
    },
  },
};
