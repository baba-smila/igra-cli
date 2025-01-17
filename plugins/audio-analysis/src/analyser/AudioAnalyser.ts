import { AudioAnalyserOptions } from './AudioAnalyser.options.js';
import { defaults } from '@igrajs/base/defaults.js';
import { IDisposable, IHasIndex } from '@igrajs/base/interfaces/index.js';
import { Subject } from 'rxjs';
import { AudioMapping, AudioMappingOptions } from '../mapping/index.js';
import { AudioResource } from '@igrajs/base/resources/index.js';
import { contrastArray } from '@igrajs/base/extensions/index.js';
import _ from 'lodash';

// TODO: Custom regions

type AudioRegions = {
  // Main volume
  main?: number;
  // Combined
  low?: number;
  mid?: number;
  high?: number;
  // Combined combined
  lowNmid?: number;
  midNhi?: number;
  // Calculated according to binCount
  loLow: number;
  hiLow: number;
  loMid: number;
  hiMid: number;
  loHi: number;
  hiHi: number;
};

export class AudioAnalyser implements IDisposable {
  constructor(
    audioResource: AudioResource,
    options: AudioAnalyserOptions,
    mappingOptions: AudioMappingOptions,
  ) {
    this.stream = audioResource.stream;
    this.audioContext = audioResource.context;
    this._dispose = audioResource.dispose;
    this.options = defaults(options, AudioAnalyserOptions);
    this.mappingOptions = defaults(mappingOptions, AudioMappingOptions);
    this.waveformData = new Array(this.fftSize).fill(0);
    this.frequency.data = new Array(this.binCount).fill(0);

    this.init();
  }

  private _dispose: () => void;
  private init() {
    const analyserNode = this.createAnalyserNode();

    this.analyserNode = analyserNode;
    this.fftSize = analyserNode.fftSize;
    this.binCount = analyserNode.frequencyBinCount;

    this.frequency.volume = new Array(this.binCount)
      .fill(0)
      .reduce((acc, _, i) => {
        const frequency =
          (i * this.audioContext.sampleRate) / analyserNode.fftSize;
        acc[Math.floor(frequency)] = 0;
        return acc;
      }, {});
    this.frequency.list = Object.keys(this.frequency.volume).map((f) =>
      parseInt(f),
    );

    this._binCounts = {
      loLow: Math.floor(this.binCount * 0.05),
      hiLow: Math.floor(this.binCount * 0.1),
      loMid: Math.floor(this.binCount * 0.2),
      hiMid: Math.floor(this.binCount * 0.4),
      loHi: Math.floor(this.binCount * 0.8),
      hiHi: 0,
    };

    this._interval = setInterval(async () => {
      await this.update();
    }, this.options.interval);
  }

  private createAnalyserNode() {
    const {
      minFrequency,
      maxFrequency,
      binCount,
      minDecibel,
      maxDecibel,
      smoothingTimeConstant,
    } = this.options;

    const mediaSource = this.audioContext.createMediaStreamSource(this.stream);
    const analyserNode = this.audioContext.createAnalyser();

    // CONSIDER: Adding the rest of the options to the analyser
    analyserNode.smoothingTimeConstant = smoothingTimeConstant;
    analyserNode.fftSize = binCount * 2;
    analyserNode.minDecibels = minDecibel;
    analyserNode.maxDecibels = maxDecibel;

    let audioNode: AudioNode = analyserNode;
    if (this.options.minFrequency || this.options.maxFrequency) {
      if (minFrequency) {
        var highpass = this.audioContext.createBiquadFilter();

        highpass.type = 'highpass';
        highpass.frequency.value = minFrequency;
        highpass.connect(audioNode);

        audioNode = highpass;
      }

      if (maxFrequency) {
        var lowpass = this.audioContext.createBiquadFilter();

        lowpass.type = 'lowpass';
        lowpass.frequency.value = maxFrequency;
        lowpass.connect(audioNode);

        audioNode = lowpass;
      }
    }

    mediaSource.connect(audioNode);

    return analyserNode;
  }

  async dispose() {
    this._dispose?.();
    clearInterval(this._interval);
  }

  private _interval: any;
  stream: MediaStream;
  analyserNode: AnalyserNode;
  audioContext: AudioContext;
  options: AudioAnalyserOptions;
  mappingOptions: AudioMappingOptions;
  fftSize: number;
  binCount: number;
  waveformData: number[];

  frequency: {
    list: number[];
    data: number[];
    volume: { [frequency: number]: number };
  } = {
    list: [],
    data: [],
    volume: {},
  };
  onUpdated: Subject<void> = new Subject();

  volume: number = 0;
  regions: AudioRegions = {
    main: 0,
    loLow: 0,
    hiLow: 0,
    loMid: 0,
    hiMid: 0,
    loHi: 0,
    hiHi: 0,
  };
  hi: number;
  mid: number;
  low: number;

  private updateWaveform() {
    try {
      // Create a new Uint8Array to store the waveform data
      const waveform: Uint8Array = new Uint8Array(this.binCount);

      // Get the waveform data
      this.analyserNode.getByteTimeDomainData(waveform);

      // convert this uint8 array to a normal array
      this.waveformData = Array.from(waveform).map((val) => val / 255);

      return this.waveformData;
    } catch {}
  }

  private _binCounts: AudioRegions;
  private updateFrequency() {
    try {
      // Create a new Uint8Array to store the frequency data
      const frequencyData: Uint8Array = new Uint8Array(this.binCount);

      // Get the frequency data
      this.analyserNode.getByteFrequencyData(frequencyData);

      // convert this uint8 array to a normal array
      this.frequency.data = Array.from(frequencyData).map((val) => val / 255);

      // Calculate the volume for each region of frequencies
      this.calculateRegionVolumes();

      // Calculate the general volume
      this.volume = this.regions.main = this._calculateVolume();

      const { contrastIntensity } = this.options;
      if (contrastIntensity) {
        this.frequency.data = contrastArray(
          this.frequency.data,
          contrastIntensity,
        );

        this.waveformData = contrastArray(this.waveformData, contrastIntensity);
      }

      // Separate the frequency data into the various freqeuncies
      this.frequency.volume = this.frequency.data.reduce((acc, vol, i) => {
        const frequency =
          (i * this.audioContext.sampleRate) / this.analyserNode.fftSize;
        acc[Math.floor(frequency)] = vol;
        return acc;
      }, {});

      return this.frequency.data;
    } catch (E) {
      console.error(E);
    }
  }

  private calculateRegionVolumes() {
    // By bin count
    let last: number;
    Object.keys(this._binCounts)
      .slice(0, -1)
      .forEach((key) => {
        this.regions[key] = this._calculateVolume(
          last > 0 ? last : 0,
          this._binCounts[key],
        );

        last = this._binCounts[key];
      });
    this.regions.hiHi = this._calculateVolume(this._binCounts.loHi);

    // Combined
    this.regions.low = this.regions.loLow * this.regions.hiLow;
    this.regions.mid = this.regions.loMid * this.regions.hiMid;
    this.regions.high = this.regions.hiHi * this.regions.loHi;

    // Combined combined
    this.regions.lowNmid = this.regions.low * this.regions.mid;
    this.regions.midNhi = this.regions.mid * this.regions.high;
  }

  private _calculateVolume(start: number = 0, end: number = this.binCount) {
    const frequencies = this.frequency.data.slice(start, end);

    if (this.options.volumeAlgorithm == 'amplitude') {
      let sum = 0;
      for (const amplitude of frequencies) sum += amplitude * amplitude;

      return Math.sqrt(sum / frequencies.length);
    } else return _.mean(frequencies);
  }

  getFrequencyVolume(frequency: number) {
    const frequencies = Object.keys(this.frequency.volume).map((f) =>
      parseInt(f),
    );

    const closestFrequency = frequencies.reduce((prev, curr) =>
      Math.abs(curr - frequency) < Math.abs(prev - frequency) ? curr : prev,
    );

    return this.frequency.volume[closestFrequency];
  }

  private _updating: boolean = false;
  async update() {
    if (this._updating) return;
    this._updating = true;

    try {
      const { frequency, waveform } = this.options;

      if (waveform) this.updateWaveform();
      if (frequency) this.updateFrequency();

      this.onUpdated.next();
    } finally {
      this._updating = false;
    }
  }

  //#region Mapping
  map(length: number, options?: AudioMappingOptions): AudioMapping;
  map<T extends IHasIndex>(
    array: T[],
    options?: AudioMappingOptions,
  ): AudioMapping;
  map(array: [], options?: AudioMappingOptions): AudioMapping;
  map(arrayOrLength: any[] | number, options?: AudioMappingOptions) {
    const array = Array.isArray(arrayOrLength)
      ? arrayOrLength
      : Array.from({ length: arrayOrLength }, (_, i) => ({ index: i }));

    return AudioMapping.map(this, array, options ?? this.mappingOptions);
  }
  //#endregion
}
