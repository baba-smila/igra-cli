import { describe, expect, it } from 'vitest';
import { AudioMapping } from '../src/mapping/AudioMapping.js';

/** Fake analyser: 8 frequency bins with recognizable values. */
function createAnalyser() {
  return {
    binCount: 8,
    frequency: {
      list: [0, 100, 200, 300, 400, 500, 600, 700],
      data: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
      volume: {},
    },
    waveformData: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
  } as any;
}

describe('AudioMapping', () => {
  it('maps every element to at least one bin (normal strategy)', () => {
    const mapping = AudioMapping.map(createAnalyser(), 4, { strategy: 'normal' });

    for (let i = 0; i < 4; i++) {
      expect(mapping.volume(i)).toBeGreaterThan(0);
    }
  });

  it('keeps the user strategy (regression: defaults used to overwrite options)', () => {
    const analyser = createAnalyser();
    const normal = AudioMapping.map(analyser, 4, { strategy: 'normal' });
    const reversed = AudioMapping.map(analyser, 4, {
      strategy: 'normal',
      reverse: true,
    });

    // reverse: false is the default — if defaults overwrote user options
    // both mappings would be identical
    expect(reversed.volume(0)).toBe(normal.volume(3));
    expect(reversed.volume(3)).toBe(normal.volume(0));
  });

  it('does not mutate the caller options object', () => {
    const options = { strategy: 'group' as const, groupProperty: 'group' };
    const array = [
      { index: 0, group: 1 },
      { index: 1, group: 0 },
    ];

    AudioMapping.map(createAnalyser(), array, options);

    expect(options).toEqual({ strategy: 'group', groupProperty: 'group' });
  });

  it('groups elements sharing the group property onto consecutive bins', () => {
    const analyser = createAnalyser();
    const array = [
      { index: 0, group: 1 },
      { index: 1, group: 0 },
      { index: 2, group: 1 },
      { index: 3, group: 0 },
    ];

    const grouped = AudioMapping.map(analyser, array, {
      strategy: 'group',
      groupProperty: 'group',
      firstFrequencyOnly: true,
    });

    // group 1 (indexes 0, 2) comes first → low bins; group 0 → high bins
    expect(grouped.volume(0)).toBeLessThan(grouped.volume(1));
    expect(grouped.volume(2)).toBeLessThan(grouped.volume(3));
  });

  it('returns 0 for unmapped indexes instead of throwing', () => {
    const mapping = AudioMapping.map(createAnalyser(), 4, { strategy: 'normal' });

    expect(mapping.volume(99)).toBe(0);
  });

  it('rebuilds the mapping when the analyser bin layout changes', () => {
    const analyser = createAnalyser();
    const mapping = AudioMapping.map(analyser, 2, { strategy: 'normal' });

    const before = mapping.volume(1);

    // Simulate a binCount change on the same analyser
    analyser.binCount = 4;
    analyser.frequency.list = [0, 200, 400, 600];
    analyser.frequency.data = [0, 0, 1, 1];

    const after = mapping.volume(1);

    expect(after).not.toBe(before);
    expect(after).toBe(1); // element 1 of 2 now starts at bin 2 of 4
  });
});
