import { setIntervalAsync } from 'set-interval-async';
import { AudioAnalyserOptions } from './AudioAnalyser.options';
import { mergeDefaults } from '@sacredjs/common/merge';
import { IDisposable } from '@sacredjs/common/interfaces';
import { Subject } from 'rxjs';

type AudioRegions = {
  main?: number;
  veryLow: number;
  low: number;
  lowMiddle: number;
  highMiddle: number;
  high: number;
  veryHigh: number;
};

// TODO: Separate the waveform and frequency data into separate properties
export class AudioAnalyser implements IDisposable {
  constructor(
    node: AnalyserNode,
    context: AudioContext,
    dispose: () => void,
    options: AudioAnalyserOptions,
  ) {
    this.node = node;
    this.context = context;
    this._dispose = dispose;
    this.fftSize = node.fftSize;
    this.binCount = node.frequencyBinCount;
    this.options = mergeDefaults(options, AudioAnalyserOptions);
    this.waveformData = new Array(this.fftSize).fill(0);
    this.frequency.data = new Array(this.binCount).fill(0);

    this.frequency.volume = new Array(this.binCount)
      .fill(0)
      .reduce((acc, _, i) => {
        const frequency = (i * node.context.sampleRate) / node.fftSize;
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

    this._interval = setIntervalAsync(async () => {
      await this.update();
    }, options.interval);
  }

  async dispose() {
    this._dispose && this._dispose();
    clearInterval(this._interval);
  }

  private _interval: any;
  node: AnalyserNode;
  context: AudioContext;
  _dispose: () => void;
  options: AudioAnalyserOptions;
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
      this.node.getByteTimeDomainData(waveform);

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
      this.node.getByteFrequencyData(frequencyData);

      // convert this uint8 array to a normal array
      this.frequency.data = Array.from(frequencyData).map((val) => val / 255);

      // Calculate the volume for each region of frequencies
      this.calculateRegionVolumes();

      // Calculate the general volume
      this.volume = this.regions.main = this._calculateVolume();

      // Contrast the frequency data
      // const { contrastIntensity } = this.options;
      // if (contrastIntensity)
      //   this.frequencyData = contrastArray(
      //     this.frequencyData,
      //     contrastIntensity,
      //   );

      // Separate the frequency data into the various freqeuncies
      this.frequency.volume = this.frequency.data.reduce((acc, vol, i) => {
        const frequency = (i * this.context.sampleRate) / this.node.fftSize;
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

  async update() {
    const { frequency, waveform } = this.options;

    if (waveform) this.updateWaveform();
    if (frequency) this.updateFrequency();

    this.onUpdated.next();
  }
}
