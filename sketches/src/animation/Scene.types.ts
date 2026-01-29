import { d } from '@igrajs/core/defaults';
import { LayerOptions } from './Layer.types';
import { POVOptions, TransitionOptions } from './Animation.types';

export type SceneOptions = {
  name: string;
  layers: LayerOptions[];
  pov?: POVOptions;
  mirror?: boolean;
  duration?: number;
  transition?: TransitionOptions;
};

export const SceneOptions: SceneOptions = {
  name: 'Scene',
  layers: [d(LayerOptions)],
};
