import {
  SacredAudioEffectOptions,
  SacredOptions,
  SacredPetalOptions,
} from '../Sacred.types.js';
import { d } from '@igrajs/core/defaults';

export type FruitOfLifeOptions = SacredOptions<FruitOfLifePetalOptions>;
export const FruitOfLifeOptions: FruitOfLifeOptions = d(SacredOptions, {
  petalOptions: [
    d(SacredPetalOptions, {
      enable: true,
      shape: 'circle',
      circles: 8,
      nodes: 6,
      radius: 30,
      style: {
        opacity: 0.3,
      },
      effects: {
        offset: 'Spread',
        audio: d(SacredAudioEffectOptions, {
          enable: true,
        }),
      },
    }),
  ],
});
export type FruitOfLifePetalOptions = SacredPetalOptions;
