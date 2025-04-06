import { AudioAnalyserOptions } from './AudioAnalyser.options.js';
import { defaults } from '@core/defaults.js';
import { Subject } from 'rxjs';
import { AudioMapping, AudioMappingOptions } from '../mapping/index.js';
import { AudioResourceInstance } from '@core/resources/index.js';
import { contrastArray } from '@core/extensions/index.js';
import _ from 'lodash';
import { ReplaceValues } from '@core/types/utils.js';
import { analyze } from 'web-audio-beat-detector';
import { HasIndex } from '@core/types/index.js';
import { PluginAPI } from '@core/internal/types/plugins/Plugin.js';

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
  AudioAnalyserBeat & {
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
    this.waveformData = new Array(this.fftSize).fill(0);
    this.frequency.data = new Array(this.binCount).fill(0);
  }

  private _interval: any;
  private _bufferResetInterval: any;
  private _bpmInterval: any;
  private _sixteenthCount: number = 0;
  private _disposeResource: () => void;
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

  volume: number = 0;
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
  };

  async dispose() {
    this.mediaRecorder.stop();
    this._disposeResource?.();
    clearInterval(this._interval);
    clearInterval(this._bufferResetInterval);
    clearInterval(this._bpmInterval);
  }

  async init() {
    this.analyserNode = this.createAnalyserNode();
    this.fftSize = this.analyserNode.fftSize;
    this.binCount = this.analyserNode.frequencyBinCount;

    this.initializeFrequencies(); // Determine the frequencies in HZ
    this.initBufferAnalysis(); // Initialize the buffer for the BPM analysis, etc

    // Start the interval to update the analyser
    this._interval = setInterval(async () => {
      await this.update();
    }, this.options.interval);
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
        const audioBuffer = this.audioContext.decodeAudioData(
          arrayBuffer as ArrayBuffer,
        );

        resolve(audioBuffer);
      };

      fileReader.readAsArrayBuffer(blob);
    });
  }

  private _sixteenthLength = 0;
  async analyseBuffer() {
    try {
      this.metrics.bpm = Math.round(await analyze(this.buffer));
      clearInterval(this._bpmInterval);
      const quarterLength = 60000 / this.metrics.bpm;
      const sixteenthLength = quarterLength / 4;
      this._bpmInterval = setInterval(async () => {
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
      }, sixteenthLength);
    } catch {}
  }

  private initializeFrequencies() {
    this.frequency.list = new Array(this.binCount)
      .fill(0)
      .map(
        (_, i) =>
          (i * this.audioContext.sampleRate) / this.analyserNode.fftSize,
      );
    // Initialize the frequency data with zeros
    this.frequency.data = new Array(this.binCount).fill(0);
    // Initialize the volume for each frequency
    this.frequency.volume = Object.fromEntries(
      this.frequency.list.map((frequency) => [frequency, 0]),
    );
  }

  private createAnalyserNode() {
    const { binCount } = this.options;
    const {
      minFrequency,
      maxFrequency,
      minDecibel,
      maxDecibel,
      smoothingTimeConstant,
    } = this.options.advanced;

    const mediaSource = this.audioContext.createMediaStreamSource(
      this.mediaStream,
    );
    const analyserNode = this.audioContext.createAnalyser();

    analyserNode.smoothingTimeConstant = smoothingTimeConstant;
    analyserNode.fftSize = binCount * 2;
    analyserNode.minDecibels = minDecibel;
    analyserNode.maxDecibels = maxDecibel;

    let audioNode: AudioNode = analyserNode;
    if (minFrequency || maxFrequency) {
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
        lowpass.frequency.value = Math.min(
          maxFrequency,
          this.audioContext.sampleRate / 2,
        );
        lowpass.connect(audioNode);

        audioNode = lowpass;
      }
    }

    mediaSource.connect(audioNode);

    return analyserNode;
  }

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
      this.volume = this.metrics.volume = this._calculateVolume();

      const { contrastIntensity } = this.options.advanced;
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
    for (let [region, [start, end]] of Object.entries(regionRanges)) {
      start = Math.floor((start / 100) * this.binCount);
      end = Math.floor((end / 100) * this.binCount);

      this.metrics[region] = this._calculateVolume(start, end);
    }
  }

  private _calculateVolume(start: number = 0, end: number = this.binCount) {
    const frequencies = this.frequency.data.slice(start, end);

    if (this.options.advanced.volumeAlgorithm == 'amplitude') {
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
  map<T extends HasIndex>(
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
