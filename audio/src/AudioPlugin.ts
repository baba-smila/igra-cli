import { AudioAnalyser } from '#analyser/index';
import { Plugin } from '@igrajs/core/internal/types/plugins/index';
import { AudioMappingMode, AudioMappingStrategy } from '#mapping/index';
import { AudioAnalysisOptions } from './AudioPlugin.options.js';
import { AudioResource, AudioResourceInstance } from '@igrajs/core/resources/audio/index';
import { SketchContext } from '@igrajs/core';
import { SketchPaths } from '@igrajs/core/types/sketch/SketchPaths.js';
import { toObject } from '@igrajs/core/array.js';

export class AudioPlugin extends Plugin<AudioAnalyser, AudioAnalysisOptions> {
  name = 'audio';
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
        onset: {
          sensitivity: {
            min: 0,
            max: 5,
            step: 0.1,
          },
          refractoryMs: {
            min: 0,
            max: 1000,
            step: 10,
          },
          minEnergy: {
            min: 0,
            max: 1,
            step: 0.01,
          },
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

  async createAudioAnalyser(audio: AudioResourceInstance, options: AudioAnalysisOptions) {
    const { mapping } = options;

    const analyser = new AudioAnalyser(audio, options, mapping);

    await analyser.init();

    return analyser;
  }
}
