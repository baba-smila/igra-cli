import { Vector } from '@sacredjs/common/class';
import { FlowerOfLife } from './FlowerOfLife';
import { SacredPetal } from '../SacredPetal';
import { FlowerOfLifePetalOptions } from './types';

export class FlowerOfLifePetal extends SacredPetal<FlowerOfLife> {
  constructor(
    flower: FlowerOfLife,
    options: FlowerOfLifePetalOptions,
    index: number,
    circle: number,
    node: number,
    position: Vector,
    mother = false,
  ) {
    super(flower, options, index, circle, node, position, mother);
  }
}
