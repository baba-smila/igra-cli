/**
 * Pure DSP feature helpers operating on the analyser's normalized (0–1)
 * arrays. Kept free of Web Audio / class state so they are unit-testable.
 */

/**
 * Root-mean-square energy of a normalized time-domain waveform
 * (0–1 values centered at 0.5 silence). Returns 0–1.
 */
export function rms(waveform: number[]): number {
  if (!waveform.length) return 0;

  let sum = 0;
  for (const value of waveform) {
    const deviation = (value - 0.5) * 2;
    sum += deviation * deviation;
  }

  return Math.sqrt(sum / waveform.length);
}

/**
 * Spectral centroid — the "center of mass" of the spectrum, perceived as
 * brightness. Returns Hz (0 when silent).
 */
export function spectralCentroid(spectrum: number[], frequencies: number[]): number {
  let weighted = 0;
  let total = 0;

  for (let i = 0; i < spectrum.length; i++) {
    weighted += spectrum[i] * frequencies[i];
    total += spectrum[i];
  }

  return total > 0 ? weighted / total : 0;
}

/**
 * Spectral flux — mean positive bin-to-bin increase since the previous
 * frame. High values mark transients/onsets. Returns 0–1.
 */
export function spectralFlux(current: number[], previous: number[]): number {
  if (!current.length) return 0;

  let sum = 0;
  for (let i = 0; i < current.length; i++) {
    const diff = current[i] - (previous[i] ?? 0);
    if (diff > 0) sum += diff;
  }

  return sum / current.length;
}

export type OnsetDetectorOptions = {
  /** Std-dev multiplier over the recent flux mean; higher = less sensitive */
  sensitivity?: number;
  /** Number of past flux samples forming the adaptive threshold */
  windowSize?: number;
  /** Minimum time between reported onsets (ms) */
  refractoryMs?: number;
  /** Band energy below which onsets are ignored (gates silence/noise) */
  minEnergy?: number;
};

export const OnsetDetectorOptions: OnsetDetectorOptions = {
  sensitivity: 1.5,
  windowSize: 43,
  refractoryMs: 120,
  minEnergy: 0.05,
};

/**
 * Energy-flux onset detector with an adaptive threshold: an onset fires when
 * the band energy rises sharply above its recent flux statistics
 * (mean + sensitivity * stddev), the band is loud enough, and the refractory
 * period since the previous onset has passed.
 */
export class OnsetDetector {
  constructor(options?: OnsetDetectorOptions) {
    this.options = { ...OnsetDetectorOptions, ...options };
  }

  readonly options: OnsetDetectorOptions;

  private history: number[] = [];
  private previous = 0;
  private lastOnsetAt = -Infinity;

  /** Minimum samples before the adaptive threshold is trusted */
  private static readonly WARMUP = 4;

  update(energy: number, now: number): boolean {
    const { sensitivity, windowSize, refractoryMs, minEnergy } = this.options;

    const flux = Math.max(0, energy - this.previous);
    this.previous = energy;

    // Threshold uses only past samples — compute before recording this one
    const mean = this.mean();
    const deviation = this.stddev(mean);
    const warm = this.history.length >= OnsetDetector.WARMUP;

    this.history.push(flux);
    if (this.history.length > windowSize) this.history.shift();

    const isOnset =
      warm &&
      energy >= minEnergy &&
      flux > mean + sensitivity * deviation &&
      flux > 0 &&
      now - this.lastOnsetAt >= refractoryMs;

    if (isOnset) this.lastOnsetAt = now;

    return isOnset;
  }

  reset() {
    this.history = [];
    this.previous = 0;
    this.lastOnsetAt = -Infinity;
  }

  private mean(): number {
    if (!this.history.length) return 0;

    let sum = 0;
    for (const value of this.history) sum += value;

    return sum / this.history.length;
  }

  private stddev(mean: number): number {
    if (!this.history.length) return 0;

    let sum = 0;
    for (const value of this.history) sum += (value - mean) * (value - mean);

    return Math.sqrt(sum / this.history.length);
  }
}
