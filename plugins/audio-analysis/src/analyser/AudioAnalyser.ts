import { AudioAnalyserOptions } from './AudioAnalyser.options';
import { defaults } from '@sacredjs/common/defaults';
import { IDisposable, IHasIndex } from '@sacredjs/common/interfaces';
import { Subject } from 'rxjs';
import { AudioMapping, AudioMappingOptions } from '../mapping';
import { AudioResource } from '@sacredjs/common/resources';

type AudioRegions = {
  main?: number;
  veryLow: number;
  low: number;
  lowMiddle: number;
  highMiddle: number;
  high: number;
  veryHigh: number;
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
      veryLow: Math.floor(this.binCount * 0.05),
      low: Math.floor(this.binCount * 0.1),
      lowMiddle: Math.floor(this.binCount * 0.2),
      highMiddle: Math.floor(this.binCount * 0.4),
      high: Math.floor(this.binCount * 0.8),
      veryHigh: 0,
    };

    this._interval = setInterval(async () => {
      await this.update();
    }, this.options.interval);
  }

  private createAnalyserNode() {
    // TODO: Consider bypass filter
    const mediaSource = this.audioContext.createMediaStreamSource(this.stream);
    const analyserNode = this.audioContext.createAnalyser();

    analyserNode.fftSize = this.options.binCount * 2;
    analyserNode.minDecibels = this.options.minDecibel;
    analyserNode.maxDecibels = this.options.maxDecibel;

    var hiFilter = this.audioContext.createBiquadFilter();
    hiFilter.type = 'highpass';
    hiFilter.frequency.value = 80;

    hiFilter.connect(analyserNode);

    mediaSource.connect(hiFilter);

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
    veryLow: 0,
    low: 0,
    lowMiddle: 0,
    highMiddle: 0,
    high: 0,
    veryHigh: 0,
  };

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

      // TODO: Audio contrast intensity
      // Contrast the frequency data
      // const { contrastIntensity } = this.options;
      // if (contrastIntensity)
      //   this.frequencyData = contrastArray(
      //     this.frequencyData,
      //     contrastIntensity,
      //   );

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
    let last: number;
    Object.keys(this.regions)
      .slice(0, -1)
      .forEach((key) => {
        this.regions[key] = this._calculateVolume(
          last > 0 ? last : 0,
          this._binCounts[key],
        );

        last = this._binCounts[key];
      });
    this.regions.veryHigh = this._calculateVolume(this._binCounts.high);
  }

  private _calculateVolume(start: number = 0, end: number = this.binCount) {
    const bins = this.frequency.data.slice(start, end);
    let sum = 0;
    for (const amplitude of bins) sum += amplitude * amplitude;

    return Math.sqrt(sum / bins.length);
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
