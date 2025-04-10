import { SacredOptions } from 'sacred/Sacred.types.js';
import { BodyDrawingOptions } from 'drawing/BodyDrawing';
import { Composition } from '@igrajs/core/art/composition';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { d } from '@igrajs/core/defaults';
import { SketchSettings } from '@igrajs/core/types/sketch';
import { AudioResource, VideoResource } from '@igrajs/core/resources';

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
    sacred: TOptions;
  };

export const SacredSettings: SacredSettings = {
  ...d(SketchSettings),
  sacred: {
    type: 'FruitOfLife',
  },
};
