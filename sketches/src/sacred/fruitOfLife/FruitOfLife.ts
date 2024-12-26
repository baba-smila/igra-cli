import { SacredPetalOptions } from '../Sacred.types';
import { Vector } from '@sacredjs/common/class';
import { Angle } from '@sacredjs/common/class';
import { FruitOfLifeOptions } from './types';
import { Sacred, SacredPetalSet } from '../Sacred';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { SacredPetal } from '../SacredPetal';

export class FruitOfLife extends Sacred<FruitOfLife> {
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

  override generatePetals(set: SacredPetalSet): SacredPetal[] {
    const options = set.options;
    const petals: SacredPetal[] = [];
    let index = 0;

    const firstPetal = new SacredPetal(
      this,
      set,
      index++,
      0,
      0,
      new Vector(),
    );

    petals.push(firstPetal);

    const baseOffset = this.equations.petal.start.offset({
      radius: options.radius,
      diameter: options.radius * 2,
    }).first;

    const slice = 360 / options.nodes;
    for (let node = 1; node <= options.nodes; node++) {
      const angle = Angle.fromDegrees(slice * node);

      let originPetal = firstPetal;
      for (let circle = 1; circle <= options.circles; circle++) {
        const position = angle.offset(baseOffset, originPetal.position);

        originPetal = new SacredPetal(
          this,
          set,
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
