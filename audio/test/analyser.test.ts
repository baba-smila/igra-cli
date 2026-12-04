import { describe, expect, it } from 'vitest';
import { AudioAnalyser } from '../src/analyser/AudioAnalyser.js';

/**
 * Builds an analyser without touching Web Audio: the constructor only reads
 * stream/context/dispose off the resource, so fakes are enough to exercise
 * the pure lookup/volume math.
 */
function createAnalyser() {
  const analyser = new AudioAnalyser(
    { mediaStream: null, audioContext: null, dispose: null } as any,
    {} as any,
    {} as any,
  );

  analyser.binCount = 5;
  analyser.frequency.list = [0, 100, 200, 300, 400];
  analyser.frequency.data = [0.1, 0.2, 0.4, 0.8, 1.0];
  analyser.frequency.volume = Object.fromEntries(
    analyser.frequency.list.map((freq, i) => [freq, analyser.frequency.data[i]]),
  );

  return analyser;
}

describe('AudioAnalyser.getFrequencyVolume', () => {
  it('resolves a single frequency to its closest bin', () => {
    const analyser = createAnalyser();

    expect(analyser.getFrequencyVolume(95)).toBe(0.2); // closest bin: 100
    expect(analyser.getFrequencyVolume(360)).toBe(1.0); // closest bin: 400
  });

  it('computes amplitude volume across a range', () => {
    const analyser = createAnalyser();

    // bins 100..300 → slice indexes [1, 3) → [0.2, 0.4]
    const expected = Math.sqrt((0.2 * 0.2 + 0.4 * 0.4) / 2);
    expect(analyser.getFrequencyVolume(100, 300)).toBeCloseTo(expected, 10);
  });

  it('resolves range ends independently (end is not collapsed onto start)', () => {
    const analyser = createAnalyser();

    // regression: the end lookup used to resolve to the start bin,
    // producing an empty slice and NaN
    expect(analyser.getFrequencyVolume(40, 120)).not.toBeNaN();
    expect(analyser.getFrequencyVolume(40, 220)).toBeCloseTo(
      Math.sqrt((0.1 * 0.1 + 0.2 * 0.2) / 2),
      10,
    );
  });

  it('returns 0 for an empty range instead of NaN', () => {
    const analyser = createAnalyser();

    expect(analyser.getFrequencyVolume(300, 300)).toBe(0);
  });
});
