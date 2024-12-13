import { SacredOptions } from 'sacred/Sacred.types';
import { BodyDrawingOptions } from 'drawing/BodyDrawing';
import { Composition } from '@sacredjs/frontend/composition';
import { SacredTypes } from './registry';
import { SketchSettings } from '@sacredjs/frontend/sketch';
import { BodyRecognitionPlugin } from '@sacredjs/body-recognition';
import { AudioAnalysisPlugin } from '@sacredjs/audio-analysis';
import d from '@sacredjs/common/defaults';
import { PluginSettings } from '@sacredjs/frontend/sketch/plugins';

export type SacredPlugins = {
  body: BodyRecognitionPlugin;
  audio: AudioAnalysisPlugin;
};

export type SacredSettings<TOptions extends SacredOptions = SacredOptions> =
  PluginSettings<SacredPlugins> &
    SketchSettings & {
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
    enable: true,
    source: 'microphone',
  },
};
