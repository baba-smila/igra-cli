import { Vector } from '@sacredjs/common/class';
import { SacredPetal } from './SacredPetal';
import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { setIntervalAsync } from 'set-interval-async';
import {
  SacredEquations,
  SacredLineOptions,
  SacredOptions,
  SacredPetalOptions,
} from './Sacred.types';
import { defaults } from '@sacredjs/common/defaults';
import { Angle } from '@sacredjs/common/class';
import { DrawingContext } from '@sacredjs/frontend/dContext';
import { AudioMapping } from '@sacredjs/audio-analysis/mapping';
import {
  equations,
  Equations,
  solveEquations,
} from '@sacredjs/frontend/equations';
import { SacredLines } from './SacredLines';
import { drawByEquations } from '@sacredjs/frontend/equations/drawEquations';
import { clearStyle } from '@sacredjs/frontend/style';

export class SacredPetalSet<TScaredPetal extends SacredPetal = SacredPetal> {
  constructor(public options: SacredPetalOptions) {}

  items: TScaredPetal[];
  audioMap: AudioMapping;
}

export abstract class Sacred<
  T extends Sacred<T, TPetal> = any,
  TPetal extends SacredPetal<T, TPetal> = SacredPetal,
> {
  equations: Equations<SacredEquations>;
  petalRadius: number;
  petalSets: SacredPetalSet<TPetal>[] = [];
  lines: SacredLines;
  options: SacredOptions;
  audioAnalyser: AudioAnalyser;
  bodyRecognition: BodyRecognition;

  abstract prepareOptions(): void;
  abstract generatePetals(set: SacredPetalSet<TPetal>): TPetal[];

  abstract init(
    options: SacredOptions,
    audioAnalyser?: AudioAnalyser,
    bodyRecognition?: BodyRecognition,
    copy?: T,
  ): void;

  protected internalInit(
    options: SacredOptions,
    audioAnalyser?: AudioAnalyser,
    bodyRecognition?: BodyRecognition,
    copy?: T,
  ) {
    this.options = options;
    this.prepareOptions();
    this.equations = equations(this.options.equations ?? SacredEquations);
    this.lines = new SacredLines(this);
    this.audioAnalyser = audioAnalyser;
    this.bodyRecognition = bodyRecognition;

    this.petalSets = [];
    this.options.petalOptions.forEach((options, index) => {
      this.petalSets.push(this.internalGeneratePetals(options, index, copy));
    });

    if (this.audioAnalyser && this.options.updateAudioMapInterval)
      setIntervalAsync(
        () => this.generateAudioMaps(),
        this.options.updateAudioMapInterval,
      );
  }

  protected internalPrepareOptions(defaultDerivedOptions?: SacredOptions) {
    defaults(this.options, SacredOptions, defaultDerivedOptions);
  }

  internalGeneratePetals(options: SacredPetalOptions, index: number, copy?: T) {
    const set = new SacredPetalSet<TPetal>(options);

    set.items = this.generatePetals(set);
    set.audioMap = this.generateAudioMap(set, copy?.petalSets[index]?.audioMap);

    this.determinePetalNeighbours(set);

    return set;
  }

  determinePetalNeighbours(petals: SacredPetalSet) {
    petals.items.forEach((petal) => {
      petal.neighbours = petals.items.filter(
        (p) =>
          p != petal &&
          p.position.distanceWith(petal.position) <= petals.options.radius + 1,
      );
    });
  }


  draw(dContext: DrawingContext) {
    const { d2 } = dContext;
    
    const equationResults = solveEquations(this.equations.parent, {
      audio: this.audioAnalyser.regions,
    });

    d2.save();
    drawByEquations(dContext, equationResults);

    clearStyle(dContext);
    this.petalSets.forEach((petals, index) => {
      const petalOptions = this.options.petalOptions[index];
      const { angle } = petalOptions;
      if (angle) {
        d2.save();
        d2.rotate(Angle.resolve(angle).radians);
      }
      this.drawPetals(dContext, petals.items, petalOptions);

      if (this.petalSets.length == 1 && this.options.lineOptions.length > 1) {
        this.options.lineOptions.forEach((lineOptions) => {
          this.drawLines(dContext, petals.items, lineOptions, petalOptions);
        });
      } else {
        const lineOptions = this.options.lineOptions[index];
        if (lineOptions)
          this.drawLines(dContext, petals.items, lineOptions, petalOptions);
      }

      if (angle) d2.restore();
    });

    d2.restore();
  }

  private drawLines(
    dContext: DrawingContext,
    petals: TPetal[],
    options: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    if (!options || !options.enable) return;

    this.lines.draw(dContext, petals, options, petalOptions);
  }

  private drawPetals(
    dContext: DrawingContext,
    petals: TPetal[],
    options: SacredPetalOptions,
  ) {
    if (!options || !options.enable) return;

    petals.forEach((petal) => petal.drawChild(dContext));
  }

  protected generateAudioMap(
    set: SacredPetalSet<TPetal>,
    copy?: AudioMapping,
  ): AudioMapping {
    if (!this.audioAnalyser) return;
    if (!set.options.effects.audio.enable) return;

    const analyser = this.audioAnalyser;
    const options = set.options.effects.audio;

    if (copy && copy.validate(analyser, set.items, options)) return copy;

    return AudioMapping.map(analyser, set.items, options);
  }

  protected generateAudioMaps() {
    this.petalSets.forEach((petals) => {
      petals.audioMap = this.generateAudioMap(petals);
    });
  }
}
