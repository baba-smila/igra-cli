import { AudioAnalyser } from './analyser/index.js';
import { Plugin } from '@core/internal/plugins/index.js';
import { AudioMappingMode, AudioMappingStrategy } from './mapping/index.js';
import { AudioAnalysisOptions } from './AudioAnalysis.options.js';
import { AudioResourceInstance } from '@core/resources/audio/index.js';
import { SketchPaneBindings } from '@core/types/sketch/index.js';
import { SketchContext } from '@core/index.js';

export class AudioAnalysisPlugin
  implements Plugin<AudioAnalyser, AudioAnalysisOptions>
{
  resourceType = 'audio';
  defaults: AudioAnalysisOptions = AudioAnalysisOptions;
  bindings?: SketchPaneBindings<AudioAnalysisOptions> = {
    resource: {
      options: null,
    },
    analysis: {
      inherit: true,
      binCount: {
        options: [32, 64, 128, 256, 512, 1024, 2048, 4096, 8192].toObject(),
      },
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
      interval: {
        max: 1000,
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

  async loadBindings(context: SketchContext) {
    this.bindings.resource.options = context
      .getResourceNames('audio')
      .toObject();
  }

  async createApi(options: AudioAnalysisOptions, context: SketchContext) {
    const audio = context.getResourceInstance<AudioResourceInstance>(
      'audio',
      options.resource,
    );

    if (!audio)
      throw new Error(
        'You must define at least one audio resource to use the audio analysis plugin.',
      );

    options.resource ??= audio.name;

    return this.createAudioAnalyser(audio, options);
  }

  async createAudioAnalyser(
    audio: AudioResourceInstance,
    options: AudioAnalysisOptions,
  ) {
    const { analysis, mapping } = options;

    const analyser = new AudioAnalyser(audio, analysis, mapping);

    await analyser.init();

    return analyser;
  }
}
