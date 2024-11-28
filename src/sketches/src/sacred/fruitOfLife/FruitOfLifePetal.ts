import { Vector } from '@sacredjs/common/class';
import { FruitOfLife } from './FruitOfLife';
import { SacredPetal } from '../SacredPetal';
import { FruitOfLifePetalOptions } from './types';

export class FruitOfLifePetal extends SacredPetal<FruitOfLife> {
  constructor(
    flower: FruitOfLife,
    options: FruitOfLifePetalOptions,
    index: number,
    circle: number,
    node: number,
    position: Vector,
    mother = false,
  ) {
    super(flower, options, index, circle, node, position, mother);
  }
}
