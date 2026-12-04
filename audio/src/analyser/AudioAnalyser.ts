import { AudioAnalyserOptions } from './AudioAnalyser.options.js';
import { defaults } from '@igrajs/core/defaults.js';
import { Subject } from 'rxjs';
import { AudioMapping, AudioMappingOptions } from '../mapping/index.js';
import { AudioResourceInstance } from '@igrajs/core/resources/index.js';
import _ from 'lodash';
import { ReplaceValues } from '@igrajs/core/types/utils.js';
import { HasIndex } from '@igrajs/core/types/index.js';
import { PluginAPI } from '@igrajs/core/internal/types/plugins/Plugin.js';
import '@igrajs/core/extensions/index.js';
import { contrast } from '@igrajs/core/array.js';
import { createRealtimeBpmAnalyzer, type BpmAnalyzer } from 'realtime-bpm-analyzer';
import { OnsetDetector, rms, spectralCentroid, spectralFlux } from './features.js';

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

/** Continuous band-energy metrics for common instrument frequency homes */
export type AudioAnalyserInstrumentBands = {
  kick: boolean | number;
  snare: boolean | number;
  hihat: boolean | number;
  bass: boolean | number;
  melody: boolean | number;
  presence: boolean | number;
};

/** Onset flags: 1 on the tick where the band energy rises sharply (a hit) */
export type AudioAnalyserInstrumentHits = {
  kickHit: boolean | number;
  snareHit: boolean | number;
  hihatHit: boolean | number;
};

export type AudioAnalyserInstruments = AudioAnalyserInstrumentBands & AudioAnalyserInstrumentHits;

/** @deprecated use AudioAnalyserInstruments */
export type AudioAnalyserDrums = AudioAnalyserInstruments;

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
  AudioAnalyserInstruments & {
    // Main volume
    volume?: number;
    bpm?: number;
    /** Spectral centroid normalized 0–1 across the analyzed band (brightness) */
    centroid?: number;
    /** Spectral centroid in Hz */
    centroidHz?: number;
    /** Mean positive spectral change since the previous tick (transient energy) */
    flux?: number;
    /** Time-domain RMS energy 0–1 */
    rms?: number;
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

// Instrument band homes in Hz. Multi-band instruments (snare: body + crack)
// report the loudest band.
const instrumentRanges: ReplaceValues<AudioAnalyserInstrumentBands, [number, number][]> = {
  kick: [[40, 120]],
  snare: [
    [150, 250],
    [2000, 5000],
  ],
  hihat: [[8000, 16000]],
  bass: [[60, 250]],
  melody: [[250, 2000]],
  presence: [[2000, 6000]],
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
  private _sixteenthCount: number = 0;
  private _disposeResource: () => void;
  private _waveformBytes: Uint8Array<ArrayBuffer>;
  private _frequencyBytes: Uint8Array<ArrayBuffer>;
  private _mediaSource: MediaStreamAudioSourceNode;
  private _offBpmReading?: () => void;
  private _bpmExact: number = null; // Unrounded tempo, used for the beat grid
  private _prevFrequencyData: number[] = [];
  private _onsets: { [band in keyof AudioAnalyserInstrumentHits]?: OnsetDetector } = {};
  mediaStream: MediaStream; // Actual stream
  analyserNode: AnalyserNode;
  bpmAnalyzer: BpmAnalyzer;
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
    centroid: 0,
    centroidHz: 0,
    flux: 0,
    rms: 0,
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
    hihat: 0,
    bass: 0,
    melody: 0,
    presence: 0,
    kickHit: 0,
    snareHit: 0,
    hihatHit: 0,
  };

  async dispose() {
    this._offBpmReading?.();
    this.bpmAnalyzer?.stop();
    clearInterval(this._interval);
    clearTimeout(this._beatTimeout);
    this._disposeResource?.();
  }

  async init() {
    this.analyserNode = this.createAnalyserNode();
    this.fftSize = this.analyserNode.fftSize;
    this.binCount = this.analyserNode.frequencyBinCount;

    // Preallocated once; reused every tick to avoid per-update GC churn
    this._waveformBytes = new Uint8Array(this.binCount);
    this._frequencyBytes = new Uint8Array(this.binCount);
    this.waveformData = new Array(this.binCount).fill(0);
    this._prevFrequencyData = new Array(this.binCount).fill(0);

    const onset = this.options.advanced.onset;
    this._onsets = {
      kickHit: new OnsetDetector(onset),
      snareHit: new OnsetDetector(onset),
      hihatHit: new OnsetDetector(onset),
    };

    this.initializeFrequencies(); // Determine the frequencies in HZ

    if (this.options.bpm) await this.initBpmAnalysis();

    // Start the interval to update the analyser
    this._interval = setInterval(async () => {
      await this.update();
    }, this.options.interval);

    this.beat();
  }

  private async initBpmAnalysis() {
    try {
      // liveInput makes the analyzer follow the track's real-time clock so
      // dropped audio reads as silence instead of inflating the tempo
      const [track] = this.mediaStream.getAudioTracks();

      this.bpmAnalyzer = await createRealtimeBpmAnalyzer(this.audioContext, {
        liveInput: track,
      });

      // The analyzer taps the same source as the AnalyserNode chain
      this._mediaSource.connect(this.bpmAnalyzer.input);

      this._offBpmReading = this.bpmAnalyzer.on('reading', (reading) => {
        this.metrics.bpm = reading.bpm;
        this._bpmExact = reading.bpmExact;
      });
    } catch (error) {
      // BPM is optional — the metrics engine keeps working without it
      console.error('[igrajs/audio] BPM analysis unavailable:', error);
    }
  }

  //#region Beat scheduling
  private _beatTimeout: any;
  private _beatAnchor: number = null; // Grid origin (performance.now() ms)
  private _beatBpm: number = null; // Tempo the grid is currently anchored at

  /**
   * Metronome-style beat flags driven by an absolute-time grid: each tick is
   * scheduled against `anchor + count * sixteenthLength`, so setTimeout
   * latency never accumulates as drift. The grid re-anchors whenever the
   * detected tempo changes. Subdivisions are sixteenth-based: eighth (2),
   * quarter (4), half (8), whole (16), double (32), quadruple (64),
   * octuple (128).
   */
  private beat() {
    const bpm = this._bpmExact || this.metrics.bpm;

    if (!bpm) {
      this._beatTimeout = setTimeout(() => this.beat(), 500);
      return;
    }

    const sixteenthLength = 60000 / bpm / 4;

    if (bpm !== this._beatBpm) {
      // Tempo changed — re-anchor the grid so the tick executing right now
      // is slot 1 (anchor + 1 * sixteenthLength == now)
      this._beatBpm = bpm;
      this._beatAnchor = performance.now() - sixteenthLength;
      this._sixteenthCount = 0;
    }

    this._sixteenthCount += 1;

    // Rebase at the full cycle so the counter never grows unbounded while
    // the grid origin stays mathematically identical
    if (this._sixteenthCount === 128) {
      this._beatAnchor += 128 * sixteenthLength;
      this._sixteenthCount = 0;
    }

    const count = this._sixteenthCount;
    this.metrics.eighth = count % 2 == 0 ? 1 : 0;
    this.metrics.quarter = count % 4 == 0 ? 1 : 0;
    this.metrics.half = count % 8 == 0 ? 1 : 0;
    this.metrics.whole = count % 16 == 0 ? 1 : 0;
    this.metrics.double = count % 32 == 0 ? 1 : 0;
    this.metrics.quadruple = count % 64 == 0 ? 1 : 0;
    this.metrics.octuple = count == 0 ? 1 : 0;

    // Absolute-time scheduling: delay to the next grid slot, not a fixed step
    const next = this._beatAnchor + (this._sixteenthCount + 1) * sixteenthLength;
    this._beatTimeout = setTimeout(() => this.beat(), Math.max(0, next - performance.now()));
  }
  //#endregion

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

    this._mediaSource = mediaSource;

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

      this.metrics.rms = rms(this.waveformData);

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

      this.updateSpectralFeatures();

      this.instrumentDetection();

      return this.frequency.data;
    } catch (E) {
      console.error(E);
    }
  }

  private updateSpectralFeatures() {
    const nyquist = this.audioContext.sampleRate / 2;

    this.metrics.centroidHz = spectralCentroid(this.frequency.data, this.frequency.list);
    this.metrics.centroid = nyquist > 0 ? this.metrics.centroidHz / nyquist : 0;
    this.metrics.flux = spectralFlux(this.frequency.data, this._prevFrequencyData);

    for (let i = 0; i < this.frequency.data.length; i++)
      this._prevFrequencyData[i] = this.frequency.data[i];
  }

  private determineFrequencies() {
    // Keys must match frequency.list exactly — getFrequencyVolume and
    // AudioDraw.spectrum read volume by list values. Updated in place.
    for (let i = 0; i < this.frequency.data.length; i++)
      this.frequency.volume[this.frequency.list[i]] = this.frequency.data[i];
  }

  private instrumentDetection() {
    const now = performance.now();

    for (let [instrument, ranges] of Object.entries(instrumentRanges)) {
      // A hit in any band counts: take the loudest band instead of last-wins
      let volume = 0;
      for (let range of ranges) {
        volume = Math.max(volume, this.getFrequencyVolume(range[0], range[1]));
      }
      this.metrics[instrument] = volume;
    }

    this.metrics.kickHit = this._onsets.kickHit.update(this.metrics.kick as number, now) ? 1 : 0;
    this.metrics.snareHit = this._onsets.snareHit.update(this.metrics.snare as number, now)
      ? 1
      : 0;
    this.metrics.hihatHit = this._onsets.hihatHit.update(this.metrics.hihat as number, now)
      ? 1
      : 0;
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
