import { AudioAnalyser } from './analyser/index.js';
import { Plugin } from '@core/internal/types/plugins/index.js';
import { AudioMappingMode, AudioMappingStrategy } from './mapping/index.js';
import { AudioAnalysisOptions } from './AudioAnalysis.options.js';
import {
  AudioResource,
  AudioResourceInstance,
} from '@core/resources/audio/index.js';
import { SketchPaneBindings } from '@core/types/sketch/index.js';
import { SketchContext } from '@core/index.js';

export class AudioAnalysisPlugin
  implements Plugin<AudioAnalyser, AudioAnalysisOptions>
{
  name = 'audio-analysis';
  resourceType = AudioResource;

  options: AudioAnalysisOptions;
  defaults = AudioAnalysisOptions;
  bindings?: SketchPaneBindings<AudioAnalysisOptions> = {
    resource: {
      options: null,
    },
    binCount: {
      options: [32, 64, 128, 256, 512, 1024, 2048, 4096, 8192].toObject(),
    },
    interval: {
      max: 1000,
    },
    bpmInterval: {
      min: 1000,
      max: 10000,
    },
    advanced: {
      inherit: true,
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
      inherit: true,
      mode: {
        options: AudioMappingMode.toObject(),
      },
      strategy: {
        options: AudioMappingStrategy.toObject(),
      },
    },
  };

  async initialize(context: SketchContext) {
    this.bindings.resource.options = context.runtime
      .getResourceNames(AudioResource)
      .toObject();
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
