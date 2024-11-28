import { SacredPetalOptions } from '../types';
import { Vector } from '@sacredjs/common/class';
import { FlowerOfLifePetal } from './FlowerOfLifePetal';
import { Angle } from '@sacredjs/common/class';
import { FlowerOfLifeOptions } from './types';
import { SacredBase } from '../SacredBase';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';

export class FlowerOfLife extends SacredBase<FlowerOfLife, FlowerOfLifePetal> {
  declare options: FlowerOfLifeOptions;

  override init(
    options: FlowerOfLifeOptions,
    audioAnalyser?: AudioAnalyser,
    bodyRecognition?: BodyRecognition,
    copy?: FlowerOfLife,
  ) {
    super.internalInit(options, audioAnalyser, bodyRecognition, copy);
  }

  override prepareOptions(): void {
    super.internalPrepareOptions(FlowerOfLifeOptions);
  }

  override generatePetals(options: SacredPetalOptions): FlowerOfLifePetal[] {
    const petals: FlowerOfLifePetal[] = [];

    let index = 0;
    const petal = new FlowerOfLifePetal(
      this,
      options,
      index++,
      0,
      0,
      new Vector(),
    );

    const baseOffset = this.equations.petal.base.offset({
      radius: options.radius,
      diameter: options.radius * 2,
    }).number;

    petals.push(petal);

    for (let circle = 1; circle <= options.circles; circle++) {
      const circlePetals = circle * options.nodes;
      const slice = 360 / circlePetals;
      const offset = baseOffset * circle;

      for (let index = 0; index < circlePetals; index++) {
        const angle = Angle.fromDegrees(slice * index);
        const node = Math.ceil((index + 1) / circle);
        const position = angle.offset(offset);

        const petal = new FlowerOfLifePetal(
          this,
          options,
          index++,
          circle,
          node,
          position,
        );

        petals.push(petal);
      }
    }

    return petals;
  }
}
