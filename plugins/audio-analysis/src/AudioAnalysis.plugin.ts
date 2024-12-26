import { AudioAnalyser } from './analyser';
import { defaults } from '@sacredjs/common/defaults';
import { Plugin } from '@sacredjs/frontend/sketch/plugins';
import { getDevices } from '@sacredjs/common/device';
import { PaneBindings } from '@sacredjs/common/types';
import { AudioMappingMode, AudioMappingStrategy } from './mapping';
import { AudioAnalysisOptions } from './AudioAnalysis.options';
import {
  AudioResource,
  AudioResourceSource,
  createAudioResource,
} from '@sacredjs/common/resources/audio';

export class AudioAnalysisPlugin
  implements Plugin<AudioAnalyser, AudioAnalysisOptions>
{
  bindings?: PaneBindings<AudioAnalysisOptions> = {
    device: {
      options: null,
    },
    source: {
      options: AudioResourceSource.toObject(),
    },
    options: {
      inherit: true,
      latencyHint: {
        options: ['balanced', 'interactive', 'playback'].toObject(),
      },
      sampleRate: {
        options: [1024, 2048, 4096, 8192, 16384, 32768, 65536].toObject(),
      },
      sampleSize: {
        options: [8, 16, 32, 64, 128, 256, 512, 1024].toObject(),
      },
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

  context: AudioContext;
  defaults: AudioAnalysisOptions = AudioAnalysisOptions;
  options: AudioAnalysisOptions;

  async loadBindings() {
    const devices = await getDevices('audio');

    this.bindings.device.options = devices.toObject(
      (device) => device.label,
      (_, index) => index,
    );
  }

  async createApi(options: AudioAnalysisOptions) {
    const audio = await createAudioResource(options);

    return this.createAudioAnalyser(audio, options);
  }

  async createAudioAnalyser(
    audioResource: AudioResource,
    options: AudioAnalysisOptions,
  ) {
    const { analysis: advanced, mapping } = options;

    const analyser = new AudioAnalyser(audioResource, advanced, mapping);

    return analyser;
  }
}
