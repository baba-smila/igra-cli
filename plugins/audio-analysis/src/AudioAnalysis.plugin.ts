import { AudioAnalyser } from './analyser/index.js';
import { Plugin } from '@igrajs/core/internal/types/plugins/index.js';
import { AudioMappingMode, AudioMappingStrategy } from './mapping/index.js';
import { AudioAnalysisOptions } from './AudioAnalysis.options.js';
import {
  AudioResource,
  AudioResourceInstance,
} from '@igrajs/core/resources/audio/index.js';
import { SketchContext } from '@igrajs/core/index.js';
import { SketchPaths } from '@igrajs/core/types/sketch/SketchPaths.js';
import { toObject } from '@igrajs/core/array.js';

export class AudioAnalysisPlugin extends Plugin<
  AudioAnalyser,
  AudioAnalysisOptions
> {
  name = 'audio-analysis';
  resourceType = AudioResource;

  defaults = AudioAnalysisOptions;

  paths: SketchPaths<AudioAnalysisOptions> = {
    breaking: '*',
    bindings: {
      resource: {
        options: null,
      },
      binCount: {
        options: toObject([32, 64, 128, 256, 512, 1024, 2048, 4096, 8192]),
      },
      interval: {
        max: 1000,
      },
      detectBPMInterval: {
        min: 1000,
        max: 10000,
      },
      advanced: {
        smoothingTimeConstant: {
          min: 0,
          max: 1,
          step: 0.01,
        },
        maxDecibel: {
          min: -100,
          max: 0,
        },
        minDecibel: {
          min: -100,
          max: 0,
        },
        minFrequency: {
          min: 0,
          max: 20000,
          step: 10,
        },
        maxFrequency: {
          min: 0,
          max: 20000,
          step: 10,
        },
        contrastIntensity: {
          min: 0,
          max: 1,
          step: 0.01,
        },
      },
      mapping: {
        mode: {
          options: toObject(AudioMappingMode),
        },
        strategy: {
          options: toObject(AudioMappingStrategy),
        },
      },
    },
  };

  async init(context: SketchContext) {
    this.paths.bindings.resource.options = toObject(
      context.runtime.getResourceNames(AudioResource),
    );
  }

  async createInstance(context: SketchContext) {
    const audio = context.runtime.getResourceInstance<AudioResourceInstance>(
      AudioResource,
      this.options.resource,
    );

    return this.createAudioAnalyser(audio, this.options);
  }

  async createAudioAnalyser(
    audio: AudioResourceInstance,
    options: AudioAnalysisOptions,
  ) {
    const { mapping } = options;

    const analyser = new AudioAnalyser(audio, options, mapping);

    await analyser.init();

    return analyser;
  }
}
