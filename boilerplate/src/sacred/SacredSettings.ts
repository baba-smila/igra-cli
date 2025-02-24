import { SacredOptions } from 'sacred/Sacred.types.js';
import { BodyDrawingOptions } from 'drawing/BodyDrawing';
import { Composition } from '@core/art/composition';
import { SacredTypes } from './registry';
import { SketchSettings } from '@core';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { d } from'@core/defaults';
import { IgraPluginSettings } from '@core';

export type SacredPlugins = {
  body: BodyRecognitionPlugin;
  audio: AudioAnalysisPlugin;
};

export type SacredSettings<TOptions extends SacredOptions = SacredOptions> =
  IgraPluginSettings<SacredPlugins> &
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
