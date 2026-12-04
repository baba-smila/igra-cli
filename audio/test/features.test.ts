import { describe, expect, it } from 'vitest';
import {
  OnsetDetector,
  rms,
  spectralCentroid,
  spectralFlux,
} from '../src/analyser/features.js';

describe('rms', () => {
  it('returns 0 for an empty waveform', () => {
    expect(rms([])).toBe(0);
  });

  it('returns 0 for silence (all samples at the 0.5 center)', () => {
    expect(rms(new Array(64).fill(0.5))).toBe(0);
  });

  it('returns 1 for a full-scale square wave', () => {
    const square = Array.from({ length: 64 }, (_, i) => (i % 2 ? 1 : 0));
    expect(rms(square)).toBeCloseTo(1, 10);
  });

  it('scales with amplitude', () => {
    const half = Array.from({ length: 64 }, (_, i) => (i % 2 ? 0.75 : 0.25));
    expect(rms(half)).toBeCloseTo(0.5, 10);
  });
});

describe('spectralCentroid', () => {
  const frequencies = [0, 100, 200, 300, 400];

  it('returns 0 for silence', () => {
    expect(spectralCentroid([0, 0, 0, 0, 0], frequencies)).toBe(0);
  });

  it('returns the bin frequency when all energy sits in one bin', () => {
    expect(spectralCentroid([0, 0, 1, 0, 0], frequencies)).toBe(200);
  });

  it('returns the mean frequency for a uniform spectrum', () => {
    expect(spectralCentroid([1, 1, 1, 1, 1], frequencies)).toBe(200);
  });

  it('shifts toward louder bins', () => {
    expect(spectralCentroid([0, 1, 0, 0, 3], frequencies)).toBeCloseTo(325, 10);
  });
});

describe('spectralFlux', () => {
  it('returns 0 for an empty spectrum', () => {
    expect(spectralFlux([], [])).toBe(0);
  });

  it('returns 0 when nothing changed', () => {
    expect(spectralFlux([0.5, 0.5], [0.5, 0.5])).toBe(0);
  });

  it('ignores decreasing bins', () => {
    expect(spectralFlux([0, 0], [1, 1])).toBe(0);
  });

  it('averages positive increases', () => {
    // one bin rose by 0.6, one fell — mean positive diff over 2 bins
    expect(spectralFlux([0.8, 0.1], [0.2, 0.5])).toBeCloseTo(0.3, 10);
  });

  it('treats a missing previous frame as silence', () => {
    expect(spectralFlux([0.4, 0.4], [])).toBeCloseTo(0.4, 10);
  });
});

describe('OnsetDetector', () => {
  const options = { sensitivity: 1.5, windowSize: 8, refractoryMs: 120, minEnergy: 0.05 };

  function warmUp(detector: OnsetDetector, ticks: number, startAt = 0, step = 50) {
    for (let i = 0; i < ticks; i++) detector.update(0, startAt + i * step);
    return startAt + ticks * step;
  }

  it('does not fire during warm-up', () => {
    const detector = new OnsetDetector(options);

    expect(detector.update(1, 0)).toBe(false);
    expect(detector.update(1, 50)).toBe(false);
  });

  it('fires on a sharp energy rise after warm-up', () => {
    const detector = new OnsetDetector(options);
    const now = warmUp(detector, 5);

    expect(detector.update(0.6, now)).toBe(true);
  });

  it('does not fire on sustained energy (no rise)', () => {
    const detector = new OnsetDetector(options);
    let now = warmUp(detector, 5);

    expect(detector.update(0.6, now)).toBe(true);
    expect(detector.update(0.6, (now += 200))).toBe(false);
    expect(detector.update(0.6, (now += 200))).toBe(false);
  });

  it('respects the refractory period', () => {
    const detector = new OnsetDetector(options);
    const now = warmUp(detector, 5);

    expect(detector.update(0.6, now)).toBe(true);
    // drop then rise again, but inside the refractory window
    detector.update(0, now + 50);
    expect(detector.update(0.6, now + 100)).toBe(false);
  });

  it('fires again after the refractory period on a new rise', () => {
    const detector = new OnsetDetector({ ...options, sensitivity: 0.5 });
    let now = warmUp(detector, 8);

    expect(detector.update(0.9, now)).toBe(true);
    // decay back to quiet
    for (let i = 0; i < 8; i++) detector.update(0, (now += 50));
    expect(detector.update(0.9, (now += 50))).toBe(true);
  });

  it('gates onsets below the energy floor', () => {
    const detector = new OnsetDetector(options);
    const now = warmUp(detector, 5);

    expect(detector.update(0.04, now)).toBe(false);
  });

  it('reset clears history and refractory state', () => {
    const detector = new OnsetDetector(options);
    let now = warmUp(detector, 5);

    expect(detector.update(0.6, now)).toBe(true);
    detector.reset();

    // Warm-up applies again after reset
    expect(detector.update(0.9, (now += 10))).toBe(false);
  });
});
