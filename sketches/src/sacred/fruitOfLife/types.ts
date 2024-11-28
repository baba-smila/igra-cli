import {
  SacredAudioEffectOptions,
  SacredOptions,
  SacredPetalOptions,
} from '../types';
import d from '@sacredjs/common/default';

export type FruitOfLifeOptions = SacredOptions<FruitOfLifePetalOptions>;
export const FruitOfLifeOptions: FruitOfLifeOptions = d(SacredOptions, {
  petalOptions: [
    d(SacredPetalOptions, {
      enabled: true,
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
          enabled: true,
        }),
      },
    }),
  ],
});
export type FruitOfLifePetalOptions = SacredPetalOptions;
