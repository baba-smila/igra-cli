import { SacredPetal } from './SacredPetal';
import { AudioAnalyser } from '@igrajs/audio-analysis';
import { BodyRecognition } from '@igrajs/body-recognition';
import { setIntervalAsync } from 'set-interval-async';
import {
  SacredEquations,
  SacredLineOptions,
  SacredOptions,
  SacredPetalOptions,
} from './Sacred.types.js';
import { defaults } from '@core/defaults';
import { Angle } from '@core/types/classes';
import { DrawingContext } from '@core';
import { AudioMapping } from '@igrajs/audio-analysis';
import { equations, Equations, solveEquations } from '@core/art/equations';
import { SacredLines } from './SacredLines';
import { drawByEquations } from '@core/art/equations';
import { clearStyle } from '@core/art/style';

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

  draw(context: DrawingContext) {
    const { d2 } = context;

    const equationResults = solveEquations(this.equations.parent, {
      audio: this.audioAnalyser.regions,
    });

    d2.save();
    drawByEquations(context, equationResults);

    clearStyle(context);
    this.petalSets.forEach((petals, index) => {
      const petalOptions = this.options.petalOptions[index];
      const { angle } = petalOptions;
      if (angle) {
        d2.save();
        d2.rotate(Angle.resolve(angle).radians);
      }
      this.drawPetals(context, petals.items, petalOptions);

      if (this.petalSets.length == 1 && this.options.lineOptions.length > 1) {
        this.options.lineOptions.forEach((lineOptions) => {
          this.drawLines(context, petals.items, lineOptions, petalOptions);
        });
      } else {
        const lineOptions = this.options.lineOptions[index];
        if (lineOptions)
          this.drawLines(context, petals.items, lineOptions, petalOptions);
      }

      if (angle) d2.restore();
    });

    d2.restore();
  }

  private drawLines(
    context: DrawingContext,
    petals: TPetal[],
    options: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    if (!options || !options.enable) return;

    this.lines.draw(context, petals, options, petalOptions);
  }

  private drawPetals(
    context: DrawingContext,
    petals: TPetal[],
    options: SacredPetalOptions,
  ) {
    if (!options || !options.enable) return;

    petals.forEach((petal) => petal.drawChild(context));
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
