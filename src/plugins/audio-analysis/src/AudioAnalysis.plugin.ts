import { tryThenOnBodyClick } from '@sacredjs/frontend/dom';
import { AudioAnalyser, AudioAnalyserOptions } from './analyser';
import {
  AudioAnalysisOptions,
  AudioAnalysisSource,
} from './AudioAnalysis.options';
import { mergeDefaults } from '@sacredjs/common/merge';
import { Plugin } from '@sacredjs/frontend/sketch/plugins';
import { getDevice } from '@sacredjs/frontend/device';
import { PaneBindings } from '@sacredjs/common/types';

export class AudioAnalysisPlugin
  implements Plugin<AudioAnalyser, AudioAnalysisOptions>
{
  bindings?: PaneBindings = {
    source: {
      options: AudioAnalysisSource.toObject(),
    },
  };

  async createApi(options: AudioAnalysisOptions) {
    // Audio analysis
    let audioAnalyser: AudioAnalyser;

    mergeDefaults(options, AudioAnalysisOptions);

    if (!options.enabled) return;

    switch (options.source) {
      case 'microphone':
        await tryThenOnBodyClick(async () => {
          audioAnalyser = await this.createMicAudioAnalyser(options);
        });
        break;
      case 'system':
        await tryThenOnBodyClick(async () => {
          audioAnalyser = await this.createSystemAudioAnalyser(options);
        });
        break;
      case 'file':
        await tryThenOnBodyClick(async () => {
          audioAnalyser = await this.createFileAudioAnalyser(
            `/assets/audio/${options.file}`,
            options,
          );
        });
        break;
    }

    return audioAnalyser;
  }

  async createSystemAudioAnalyser(
    options?: AudioAnalyserOptions,
    context?: AudioContext,
  ) {
    context = context ?? this.createAudioContext(options);

    const device = await getDevice('audio', options.deviceIndex);

    const mediaStream = await navigator.mediaDevices.getDisplayMedia({
      audio: {
        deviceId: device.deviceId,
        ...(options.mediaOptions ?? {}),
      },
    });

    return this.createAudioAnalyser(mediaStream, options, context);
  }

  async createFileAudioAnalyser(
    url: string,
    options?: AudioAnalyserOptions,
    context?: AudioContext,
  ) {
    context = context ?? this.createAudioContext(options);

    const audio = new Audio(url);
    const stream = context.createMediaStreamDestination();
    const source = context.createMediaElementSource(audio);

    source.connect(stream);
    source.connect(context.destination);

    audio.loop = true;
    audio.volume = 1;
    audio.muted = false;

    await audio.play();

    return this.createAudioAnalyser(
      stream.stream,
      options,
      context,
      () => (audio.src = null),
    );
  }

  async createMicAudioAnalyser(
    options?: AudioAnalyserOptions,
    context?: AudioContext,
  ) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: options.mediaOptions || true,
    });

    context = context ?? this.createAudioContext(options);

    return this.createAudioAnalyser(stream, options, context);
  }

  createAudioContext(options: AudioAnalyserOptions) {
    return new AudioContext({
      // The sampleRate divided in 2 is the maximum frequency that can be represented
      // Therefore, a sampleRate of 20000 means that the maximum frequency is 10000 Hz
      // The human hearing range is 20Hz to 20KHz
      // The human hearing range that we actually care about is 10KHz
      // Anything else is just noise or sounds too high pitched
      sampleRate: options.sampleRate ?? 15000 /* HUMAN HEARING */,
    });
  }

  createAudioAnalyser(
    mediaStream: MediaStream,
    options?: AudioAnalyserOptions,
    context?: AudioContext,
    dispose?: () => void,
  ) {
    context = context ?? new AudioContext();

    const mediaSource = context.createMediaStreamSource(mediaStream);
    const analyserNode = context.createAnalyser();

    analyserNode.fftSize = options.fftSize;
    analyserNode.minDecibels = options.minDecibel;
    analyserNode.maxDecibels = options.maxDecibel;

    var hiFilter = context.createBiquadFilter();
    hiFilter.type = 'highpass';
    hiFilter.frequency.value = 80;

    hiFilter.connect(analyserNode);

    mediaSource.connect(hiFilter);

    const analyser = new AudioAnalyser(analyserNode, context, dispose, options);

    return analyser;
  }
}
