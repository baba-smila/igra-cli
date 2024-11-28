import { SacredOptions } from 'sacred/types';
import { BodyDrawingOptions } from 'drawing/BodyDrawing';
import { Composition } from '@sacredjs/frontend/composition';
import { SacredTypes } from './registry';
import { SketchSettings } from '@sacredjs/frontend/sketch';
import { BodyRecognitionPlugin } from '@sacredjs/body-recognition';
import { AudioAnalysisPlugin } from '@sacredjs/audio-analysis';
import d from '@sacredjs/common/default';
import { Ctor } from '@sacredjs/common/types';

export type SacredPlugins = {
  body: Ctor<BodyRecognitionPlugin>;
  audio: Ctor<AudioAnalysisPlugin>;
};

export type SacredSettings<TOptions extends SacredOptions = SacredOptions> =
  SketchSettings<SacredPlugins> & {
    sacred: TOptions & {
      type: SacredTypes;
      drawBody?: BodyDrawingOptions;
      composition?: Composition;
      amount: number;
    };
  };

export const SacredSettings: SacredSettings = {
  ...d(SketchSettings),
  sacred: {
    amount: 1,
    type: 'FruitOfLife',
  },
  audio: {
    enabled: true,
    type: 'microphone',
  },
};
