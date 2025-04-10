import { d } from '@igrajs/core/defaults';
import { SacredOptions, SacredPetalOptions } from '../Sacred.types.js';

export type FlowerOfLifeOptions = SacredOptions<FlowerOfLifePetalOptions>;
export const FlowerOfLifeOptions: FlowerOfLifeOptions = d(SacredOptions, {
  petalOptions: [
    d(SacredPetalOptions, {
      enable: true,
      shape: 'circle',
      circles: 6,
      nodes: 6,
      radius: 30,
      style: {
        opacity: 0.3,
      },
    }),
  ],
});

export type FlowerOfLifePetalOptions = SacredPetalOptions;
