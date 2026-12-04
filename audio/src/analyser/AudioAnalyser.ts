import { AudioAnalyserOptions } from './AudioAnalyser.options.js';
import { defaults } from '@igrajs/core/defaults.js';
import { Subject } from 'rxjs';
import { AudioMapping, AudioMappingOptions } from '../mapping/index.js';
import { AudioResourceInstance } from '@igrajs/core/resources/index.js';
import _ from 'lodash';
import { ReplaceValues } from '@igrajs/core/types/utils.js';
import { analyze } from 'web-audio-beat-detector';
import { HasIndex } from '@igrajs/core/types/index.js';
import { PluginAPI } from '@igrajs/core/internal/types/plugins/Plugin.js';
import '@igrajs/core/extensions/index.js';
import { contrast } from '@igrajs/core/array.js';

export type AudioAnalyserRegions = {
  all?: number;
  low?: number;
  mid?: number;
  high?: number;
  lowNmid?: number;
  midNhi?: number;
  loLow: number;
  hiLow: number;
  loMid: number;
  hiMid: number;
  loHi: number;
  hiHi: number;
};

export type AudioAnalyserDrums = {
  kick: boolean | number;
  snare: boolean | number;
  guitarLow: boolean | number;
  guitarMid: boolean | number;
  guitarHigh: boolean | number;
};

export type AudioAnalyserBeat = {
  eighth?: boolean | number;
  quarter?: boolean | number;
  half?: boolean | number;
  whole?: boolean | number;
  double?: boolean | number;
  quadruple?: boolean | number;
  octuple?: boolean | number;
};

export type AudioAnalyserMetrics = AudioAnalyserRegions &
  AudioAnalyserBeat &
  AudioAnalyserDrums & {
    // Main volume
    volume?: number;
    bpm?: number;
  };

export type AudioAnalyserMetricsKeys = keyof AudioAnalyserMetrics;

// Percentage ranges for the various regions of frequencies
const regionRanges: ReplaceValues<AudioAnalyserRegions, [number, number]> = {
  all: [0, 100],
  low: [0, 30],
  loLow: [0, 15],
  hiLow: [15, 30],
  lowNmid: [0, 60],
  mid: [30, 60],
  loMid: [30, 45],
  hiMid: [45, 60],
  midNhi: [30, 100],
  high: [60, 100],
  loHi: [60, 75],
  hiHi: [75, 100],
};

const drumRanges: ReplaceValues<AudioAnalyserDrums, [number, number][]> = {
  kick: [[60, 200]],
  snare: [
    [800, 2500],
    [3000, 6000],
  ],
  guitarLow: [[0, 150]],
  guitarMid: [[200, 300]],
  guitarHigh: [[500, 100]],
};

export class AudioAnalyser implements PluginAPI<AudioAnalyserOptions> {
  constructor(
    public audio: AudioResourceInstance,
    options: AudioAnalyserOptions,
    mappingOptions: AudioMappingOptions,
  ) {
    this.mediaStream = audio.mediaStream;
    this.audioContext = audio.audioContext;
    this._disposeResource = audio.dispose;
    this.options = defaults(options, AudioAnalyserOptions);
    this.mappingOptions = defaults(mappingOptions, AudioMappingOptions);
    // fftSize/binCount are re-read from the actual AnalyserNode in init()
    this.binCount = this.options.binCount;
    this.fftSize = this.binCount * 2;
    this.waveformData = new Array(this.binCount).fill(0);
    this.frequency.data = new Array(this.binCount).fill(0);
  }

  private _interval: any;
  private _bufferResetInterval: any;
  private _sixteenthCount: number = 0;
  private _disposeResource: () => void;
  private _waveformBytes: Uint8Array<ArrayBuffer>;
  private _frequencyBytes: Uint8Array<ArrayBuffer>;
  buffer: AudioBuffer;
  mediaStream: MediaStream; // Actual stream
  mediaRecorder: MediaRecorder; // For BPM Analysis
  analyserNode: AnalyserNode;
  bpmAnalyser: any;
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

  metrics: AudioAnalyserMetrics = {
    volume: 0,
    bpm: null,
    low: 0,
    mid: 0,
    high: 0,
    lowNmid: 0,
    midNhi: 0,
    loLow: 0,
    hiLow: 0,
    loMid: 0,
    hiMid: 0,
    loHi: 0,
    hiHi: 0,
    kick: 0,
    snare: 0,
    guitarLow: 0,
    guitarMid: 0,
    guitarHigh: 0,
  };

  async dispose() {
    this.mediaRecorder.stop();
    this._disposeResource?.();
    clearInterval(this._interval);
    clearInterval(this._bufferResetInterval);
    clearTimeout(this._beatTimeout);
  }

  async init() {
    this.analyserNode = this.createAnalyserNode();
    this.fftSize = this.analyserNode.fftSize;
    this.binCount = this.analyserNode.frequencyBinCount;

    // Preallocated once; reused every tick to avoid per-update GC churn
    this._waveformBytes = new Uint8Array(this.binCount);
    this._frequencyBytes = new Uint8Array(this.binCount);
    this.waveformData = new Array(this.binCount).fill(0);

    this.initializeFrequencies(); // Determine the frequencies in HZ
    this.initBufferAnalysis(); // Initialize the buffer for the BPM analysis, etc

    // Start the interval to update the analyser
    this._interval = setInterval(async () => {
      await this.update();
    }, this.options.interval);

    this.beat();
  }

  private initBufferAnalysis() {
    this.mediaRecorder = new MediaRecorder(this.mediaStream);
    this.mediaRecorder.ondataavailable = async (e) => {
      if (!e?.data?.size) return;

      this.buffer = await this.convertBlobToAudioBuffer(e.data);
      await this.analyseBuffer();
    };

    this._bufferResetInterval = setInterval(() => {
      this.mediaRecorder.stop();
      this.mediaRecorder.start();
    }, this.options.detectBPMInterval);

    this.mediaRecorder.start();

    // First one is after 10 seconds - the rest, defined in the options
    setTimeout(() => {
      this.mediaRecorder.stop();
      this.mediaRecorder.start();
    }, 10000);
  }

  private async convertBlobToAudioBuffer(blob) {
    return new Promise<AudioBuffer>((resolve) => {
      let fileReader = new FileReader();

      fileReader.onloadend = () => {
        const arrayBuffer = fileReader.result;
        const audioBuffer = this.audioContext.decodeAudioData(arrayBuffer as ArrayBuffer);

        resolve(audioBuffer);
      };

      fileReader.readAsArrayBuffer(blob);
    });
  }

  async analyseBuffer() {
    try {
      this.metrics.bpm = Math.round(await analyze(this.buffer));
    } catch {}
  }

  private _beatTimeout: any;
  private beat() {
    if (this.metrics.bpm) {
      const quarterLength = 60000 / this.metrics.bpm;
      const sixteenthLength = quarterLength / 4;
      this._sixteenthCount += 1;
      if (this._sixteenthCount % 2 == 0) this.metrics.eighth = 1;
      else this.metrics.eighth = 0;
      if (this._sixteenthCount % 4 == 0) this.metrics.quarter = 1;
      else this.metrics.quarter = 0;
      if (this._sixteenthCount % 8 == 0) this.metrics.half = 1;
      else this.metrics.half = 0;
      if (this._sixteenthCount % 16 == 0) this.metrics.whole = 1;
      else this.metrics.whole = 0;
      if (this._sixteenthCount % 32 == 0) this.metrics.double = 1;
      else this.metrics.double = 0;
      if (this._sixteenthCount % 64 == 0) this.metrics.quadruple = 1;
      else this.metrics.quadruple = 0;
      if (this._sixteenthCount == 64) {
        this.metrics.octuple = 1;
        this._sixteenthCount = 0;
      } else this.metrics.octuple = 0;

      this._beatTimeout = setTimeout(() => this.beat(), sixteenthLength);
    } else this._beatTimeout = setTimeout(() => this.beat(), 500);
  }

  private initializeFrequencies() {
    this.frequency.list = new Array(this.binCount)
      .fill(0)
      .map((_, i) => (i * this.audioContext.sampleRate) / this.analyserNode.fftSize);
    // Initialize the frequency data with zeros
    this.frequency.data = new Array(this.binCount).fill(0);
    // Initialize the volume for each frequency
    this.frequency.volume = Object.fromEntries(
      this.frequency.list.map((frequency) => [frequency, 0]),
    );
  }

  private createAnalyserNode() {
    const { binCount } = this.options;
    const { frequency, decibel, smoothingTimeConstant } = this.options.advanced;

    const mediaSource = this.audioContext.createMediaStreamSource(this.mediaStream);
    const analyserNode = this.audioContext.createAnalyser();

    analyserNode.smoothingTimeConstant = smoothingTimeConstant;
    analyserNode.fftSize = binCount * 2;
    analyserNode.minDecibels = decibel.min;
    analyserNode.maxDecibels = decibel.max;

    let audioNode: AudioNode = analyserNode;
    if (frequency.min || frequency.max) {
      if (frequency.min) {
        let highpass = this.audioContext.createBiquadFilter();

        highpass.type = 'highpass';
        highpass.frequency.value = frequency.min;
        highpass.connect(audioNode);

        audioNode = highpass;
      }

      if (frequency.max) {
        let lowpass = this.audioContext.createBiquadFilter();

        lowpass.type = 'lowpass';
        lowpass.frequency.value = Math.min(frequency.max, this.audioContext.sampleRate / 2);
        lowpass.connect(audioNode);

        audioNode = lowpass;
      }
    }

    mediaSource.connect(audioNode);

    return analyserNode;
  }

  private updateWaveform() {
    try {
      // Read into the preallocated buffer and normalize in place (0–1)
      this.analyserNode.getByteTimeDomainData(this._waveformBytes);

      for (let i = 0; i < this._waveformBytes.length; i++)
        this.waveformData[i] = this._waveformBytes[i] / 255;

      return this.waveformData;
    } catch {}
  }

  private updateFrequency() {
    try {
      // Read into the preallocated buffer and normalize in place (0–1)
      this.analyserNode.getByteFrequencyData(this._frequencyBytes);

      for (let i = 0; i < this._frequencyBytes.length; i++)
        this.frequency.data[i] = this._frequencyBytes[i] / 255;

      // Calculate the volume for each region of frequencies
      this.regionVolumes();

      // Calculate the general volume
      this.metrics.volume = this._calculateVolume();

      // this.contrast();

      this.determineFrequencies();

      this.drumDetection();

      return this.frequency.data;
    } catch (E) {
      console.error(E);
    }
  }

  private determineFrequencies() {
    // Keys must match frequency.list exactly — getFrequencyVolume and
    // AudioDraw.spectrum read volume by list values. Updated in place.
    for (let i = 0; i < this.frequency.data.length; i++)
      this.frequency.volume[this.frequency.list[i]] = this.frequency.data[i];
  }

  private drumDetection() {
    for (let [drum, ranges] of Object.entries(drumRanges)) {
      // A hit in any band counts: take the loudest band instead of last-wins
      let volume = 0;
      for (let range of ranges) {
        volume = Math.max(volume, this.getFrequencyVolume(range[0], range[1]));
      }
      this.metrics[drum] = volume;
    }
  }

  //#region Volume calculations
  private regionVolumes() {
    for (let [region, [start, end]] of Object.entries(regionRanges)) {
      start = Math.floor((start / 100) * this.binCount);
      end = Math.floor((end / 100) * this.binCount);

      this.metrics[region] = this._calculateVolume(start, end);
    }
  }

  private _calculateVolume(start: number = 0, end: number = this.binCount) {
    const {
      volume: { threshold, algorithm },
    } = this.options.advanced;
    const frequencies = this.frequency.data.slice(start, end);

    if (!frequencies.length) return 0;

    let volume: number;

    if (algorithm == 'amplitude') {
      let sum = 0;
      for (const amplitude of frequencies) sum += amplitude * amplitude;

      volume = Math.sqrt(sum / frequencies.length);
    } else volume = _.mean(frequencies);

    if (threshold && volume < threshold) return 0;

    return volume;
  }
  //#endregion

  //#region Get Frequency Volume
  private _closestFreqCache: { [key: number]: number } = {};
  getFrequencyVolume(frequency: number): number;
  getFrequencyVolume(start: number, end: number): number;
  getFrequencyVolume(start: number, end?: number) {
    start = this._closestFreqCache[start] ??= this.frequency.list.reduce((prev, curr) =>
      Math.abs(curr - start) < Math.abs(prev - start) ? curr : prev,
    );

    if (!end) return this.frequency.volume[start];

    end = this._closestFreqCache[end] ??= this.frequency.list.reduce((prev, curr) =>
      Math.abs(curr - end) < Math.abs(prev - end) ? curr : prev,
    );

    const startIndex = this.frequency.list.indexOf(start);
    const endIndex = this.frequency.list.indexOf(end);

    return this._calculateVolume(startIndex, endIndex);
  }
  //#endregion

  //#region Update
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
  //#endregion

  //#region Mapping
  map(length: number, options?: AudioMappingOptions): AudioMapping;
  map<T extends HasIndex>(array: T[], options?: AudioMappingOptions): AudioMapping;
  map(array: [], options?: AudioMappingOptions): AudioMapping;
  map(arrayOrLength: any[] | number, options?: AudioMappingOptions) {
    const array = Array.isArray(arrayOrLength)
      ? arrayOrLength
      : Array.from({ length: arrayOrLength }, (_, i) => ({ index: i }));

    return AudioMapping.map(this, array, options ?? this.mappingOptions);
  }
  //#endregion
}
