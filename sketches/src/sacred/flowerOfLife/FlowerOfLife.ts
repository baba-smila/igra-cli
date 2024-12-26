import { SacredPetalOptions } from '../Sacred.types';
import { Vector } from '@sacredjs/common/class';
import { Angle } from '@sacredjs/common/class';
import { FlowerOfLifeOptions } from './types';
import { Sacred, SacredPetalSet } from '../Sacred';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { SacredPetal } from '../SacredPetal';

export class FlowerOfLife extends Sacred<FlowerOfLife> {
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

  override generatePetals(set: SacredPetalSet): SacredPetal[] {
    const options = set.options;
    const petals: SacredPetal[] = [];

    let index = 0;
    const petal = new SacredPetal(
      this,
      set,
      index++,
      0,
      0,
      new Vector(),
    );

    const baseOffset = this.equations.petal.start.offset({
      radius: options.radius,
      diameter: options.radius * 2,
    }).first;

    petals.push(petal);

    for (let circle = 1; circle <= options.circles; circle++) {
      const circlePetals = circle * options.nodes;
      const slice = 360 / circlePetals;
      const offset = baseOffset * circle;

      for (let index = 0; index < circlePetals; index++) {
        const angle = Angle.fromDegrees(slice * index);
        const node = Math.ceil((index + 1) / circle);
        const position = angle.offset(offset);

        const petal = new SacredPetal(
          this,
          set,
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
