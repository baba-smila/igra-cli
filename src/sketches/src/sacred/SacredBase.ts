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
} from './types';
import { mergeDefaults } from '@sacredjs/common/merge';
import { Angle } from '@sacredjs/common/class';
import { DrawingContext } from '@sacredjs/frontend/context';
import { AudioMap, AudioMapping } from '@sacredjs/audio-analysis/mapping';
import { equations, Equations, solveEquations } from '@sacredjs/frontend/equations';
import { SacredLines } from './SacredLines';
import { drawByEquations } from '@sacredjs/frontend/equations/drawEquations';

export type SacredPetals<TScaredPetal extends SacredPetal = SacredPetal> = {
  items: TScaredPetal[];
  options: SacredPetalOptions;
  audioMap?: AudioMap;
};

export abstract class SacredBase<
  T extends SacredBase<T, TPetal> = any,
  TPetal extends SacredPetal<T, TPetal> = SacredPetal,
> {
  equations: Equations<SacredEquations>;
  petalRadius: number;
  petals: SacredPetals<TPetal>[] = [];
  motherPetals: TPetal[] = [];
  lines: SacredLines;
  options: SacredOptions;
  audioAnalyser: AudioAnalyser;
  bodyRecognition: BodyRecognition;

  abstract prepareOptions(): void;
  abstract generatePetals(options: SacredPetalOptions): TPetal[];

  protected generateMotherPetals(copy?: T): void {
    const options = this.options.motherPetalOptions;
    if (!options.enabled) return;

    for (let circle = 2; circle < options.circles - 1; circle += 1) {
      const petal = new SacredPetal(
        this as any,
        options,
        circle,
        circle,
        0,
        new Vector(),
        true,
      ) as any;

      this.motherPetals.push(petal);
    }
  }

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

    this.generateMotherPetals();

    this.petals = [];
    this.options.petalOptions.forEach((options, index) => {
      this.petals.push(this.internalGeneratePetals(options, index, copy));
    });

    if (this.audioAnalyser && this.options.updateAudioMapInterval)
      setIntervalAsync(
        () => this.generateAudioMaps(),
        this.options.updateAudioMapInterval,
      );
  }

  protected internalPrepareOptions(defaultDerivedOptions?: SacredOptions) {
    mergeDefaults(this.options, SacredOptions, defaultDerivedOptions);
  }

  internalGeneratePetals(options: SacredPetalOptions, index: number, copy?: T) {
    const items = this.generatePetals(options);
    const petals = {
      items,
      options,
      audioMap: this.generateAudioMap(
        { items, options },
        copy?.petals[index]?.audioMap,
      ),
    };

    this.determinePetalNeighbours(petals);

    return petals;
  }

  determinePetalNeighbours(petals: SacredPetals) {
    petals.items.forEach((petal) => {
      petal.neighbours = petals.items.filter(
        (p) =>
          p != petal &&
          p.position.distanceWith(petal.position) <= petals.options.radius + 1,
      );
    });
  }

  audioEffect() {
    this.petals.forEach((petals) => {
      if (!petals.audioMap) return;

      petals.items.forEach((petal, index) => {
        if (petal.isMain) return;

        petal.volume = petals.audioMap.volume(this.audioAnalyser, index);
      });
    });
  }

  draw(context: DrawingContext) {
    const { p } = context;
    const { offset, rotate } = this.options.effects;

    if (this.audioAnalyser) this.audioEffect();

    const equationResults = solveEquations(this.equations.parent, {
      audio: this.audioAnalyser.regions,
      ...this,
    });

    p.push();
    drawByEquations(context, equationResults);

    this.drawMotherPetals(context);
    this.petals.forEach((petals, index) => {
      const petalOptions = this.options.petalOptions[index];
      const { angle } = petalOptions;
      if (angle) {
        p.push();
        p.rotate(Angle.resolve(angle).degrees);
      }
      this.drawPetals(context, petals.items, petalOptions);

      if (this.petals.length == 1 && this.options.lineOptions.length > 1) {
        this.options.lineOptions.forEach((lineOptions) => {
          this.drawLines(context, petals.items, lineOptions, petalOptions);
        });
      } else {
        const lineOptions = this.options.lineOptions[index];
        if (lineOptions)
          this.drawLines(context, petals.items, lineOptions, petalOptions);
      }

      if (angle) p.pop();
    });

    p.pop();
  }

  private drawMotherPetals(context: DrawingContext) {
    const options = this.options.motherPetalOptions;
    if (!options || options.enabled) return;

    this.motherPetals.forEach((petal) => petal.drawMother(context));
  }

  private drawLines(
    context: DrawingContext,
    petals: TPetal[],
    options: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    if (!options || !options.enabled) return;

    this.lines.draw(context, petals, options, petalOptions);
  }

  private drawPetals(
    context: DrawingContext,
    petals: TPetal[],
    options: SacredPetalOptions,
  ) {
    if (!options || !options.enabled) return;

    petals.forEach((petal) => petal.drawChild(context));
  }

  protected generateAudioMap(
    petals: SacredPetals<TPetal>,
    copy?: AudioMap,
  ): AudioMap {
    if (!this.audioAnalyser) return;
    if (!petals.options.effects.audio.enabled) return;

    const analyser = this.audioAnalyser;
    const options = petals.options.effects.audio;

    if (copy && copy.validate(petals.items, options)) return copy;

    return AudioMapping.map(analyser, petals.items, options);
  }

  protected generateAudioMaps() {
    this.petals.forEach((petals) => {
      petals.audioMap = this.generateAudioMap(petals);
    });
  }
}
