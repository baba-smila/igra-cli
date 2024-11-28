import { SacredPetalOptions } from '../types';
import { Vector } from '@sacredjs/common/class';
import { FruitOfLifePetal } from './FruitOfLifePetal';
import { Angle } from '@sacredjs/common/class';
import { FruitOfLifeOptions } from './types';
import { SacredBase } from '../SacredBase';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';

export class FruitOfLife extends SacredBase<FruitOfLife, FruitOfLifePetal> {
  declare options: FruitOfLifeOptions;

  override prepareOptions(): void {
    super.internalPrepareOptions(FruitOfLifeOptions);
  }

  override init(
    options: FruitOfLifeOptions,
    audioAnalyser?: AudioAnalyser,
    bodyRecognition?: BodyRecognition,
    copy?: FruitOfLife,
  ) {
    super.internalInit(options, audioAnalyser, bodyRecognition, copy);
  }

  override generatePetals(options: SacredPetalOptions): FruitOfLifePetal[] {
    const petals: FruitOfLifePetal[] = [];
    let index = 0;
    const firstPetal = new FruitOfLifePetal(
      this,
      options,
      index++,
      0,
      0,
      new Vector(),
    );

    petals.push(firstPetal);

    const baseOffset = this.equations.petal.base.offset({
      radius: options.radius,
      diameter: options.radius * 2,
    }).number;

    const slice = 360 / options.nodes;
    for (let node = 1; node <= options.nodes; node++) {
      const angle = Angle.fromDegrees(slice * node);

      let originPetal = firstPetal;
      for (let circle = 1; circle <= options.circles; circle++) {
        const position = angle.offset(baseOffset, originPetal.position);

        originPetal = new FruitOfLifePetal(
          this,
          options,
          index++,
          circle,
          node,
          position,
        );

        petals.push(originPetal);
      }
    }

    return petals;
  }
}
