import d from '@sacredjs/common/default';
import { SacredOptions, SacredPetalOptions } from '../types';

export type FlowerOfLifeOptions = SacredOptions<FlowerOfLifePetalOptions>;
export const FlowerOfLifeOptions: FlowerOfLifeOptions = d(SacredOptions, {
  petalOptions: [
    d(SacredPetalOptions, {
      enabled: true,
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
