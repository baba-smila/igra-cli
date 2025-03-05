import { SacredOptions } from 'sacred/Sacred.types.js';
import { BodyDrawingOptions } from 'drawing/BodyDrawing';
import { Composition } from '@core/art/composition';
import { SacredTypes } from './registry';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { d } from '@core/defaults';
import { SketchSettings } from '@core/types/sketch';
import { AudioResource, VideoResource } from '@core/resources';

export type SacredSettings<TOptions extends SacredOptions = SacredOptions> =
  SketchSettings<
    {
      body: BodyRecognitionPlugin;
      audio: AudioAnalysisPlugin;
    },
    {
      audio: AudioResource;
      video: VideoResource;
    }
  > & {
    drawBody: BodyDrawingOptions;
    composition: Composition;
    sacred: TOptions & {
      type: SacredTypes;
      amount: number;
    };
  };

export const SacredSettings: SacredSettings = {
  ...d(SketchSettings),
  sacred: {
    amount: 1,
    type: 'FruitOfLife',
  },
};
