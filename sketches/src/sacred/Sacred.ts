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

export type SacredPetals<TScaredPetal extends SacredPetal = SacredPetal> = {
  items: TScaredPetal[];
  options: SacredPetalOptions;
  audioMap?: AudioMapping;
};

export abstract class Sacred<
  T extends Sacred<T, TPetal> = any,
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
    if (!options.enable) return;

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
    defaults(this.options, SacredOptions, defaultDerivedOptions);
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
    // TODO: Consider one frequency per item in audio mapping
    // TODO: Consider pulling the frequency from the petal
    this.petals.forEach((petals) => {
      if (!petals.audioMap) return;

      petals.items.forEach((petal, index) => {
        if (petal.isMain) return;

        petal.volume = petals.audioMap.vol(this.audioAnalyser, index);
      });
    });
  }

  draw(dContext: DrawingContext) {
    const { d2 } = dContext;

    if (this.audioAnalyser) this.audioEffect();

    const equationResults = solveEquations(this.equations.parent, {
      audio: this.audioAnalyser.regions,
    });

    d2.save();
    drawByEquations(dContext, equationResults);

    this.drawMotherPetals(dContext);

    clearStyle(dContext);
    this.petals.forEach((petals, index) => {
      const petalOptions = this.options.petalOptions[index];
      const { angle } = petalOptions;
      if (angle) {
        d2.save();
        d2.rotate(Angle.resolve(angle).radians);
      }
      this.drawPetals(dContext, petals.items, petalOptions);

      if (this.petals.length == 1 && this.options.lineOptions.length > 1) {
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

  private drawMotherPetals(dContext: DrawingContext) {
    const options = this.options.motherPetalOptions;
    if (!options || options.enable) return;

    this.motherPetals.forEach((petal) => petal.drawMother(dContext));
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
    petals: SacredPetals<TPetal>,
    copy?: AudioMapping,
  ): AudioMapping {
    if (!this.audioAnalyser) return;
    if (!petals.options.effects.audio.enable) return;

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
