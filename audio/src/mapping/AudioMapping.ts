import { shuffleObject } from '@igrajs/core/object.js';
import { AudioAnalyser } from '../analyser/index.js';
import _ from 'lodash';
import { distinct, indexArrayToArray } from '@igrajs/core/array.js';
import { HasIndex } from '@igrajs/core/types/index.js';
import { d } from '@igrajs/core/defaults.js';
import { AudioMappingOptions } from './AudioMapping.options.js';

export class AudioMapping {
  constructor(
    private analyser: AudioAnalyser,
    private map: { [key: number]: number[] },
    private array: any[],
    private options: AudioMappingOptions,
  ) {
    this.options = _.cloneDeep(options);
    this.length = array.length;
    this.binCount = analyser.binCount;
  }

  private length: number;
  private binCount: number;

  validate(audio: AudioAnalyser, array: any[], options: AudioMappingOptions) {
    if (this.analyser != audio || !_.isEqual(options, this.options)) return false;

    return array.length === this.length;
  }

  // Rebuilds the bin assignment when the analyser's bin layout or the
  // mapped array's length changed since the map was computed.
  private revalidate() {
    if (this.binCount === this.analyser.binCount && this.length === this.array.length) return;

    this.map = AudioMapping.buildMap(this.analyser, this.array, this.options);
    this.length = this.array.length;
    this.binCount = this.analyser.binCount;
  }

  volume(index: number) {
    this.revalidate();

    const indexes = this.map[index];

    if (!indexes?.length) return 0;

    if (this.options.firstFrequencyOnly) {
      if (this.options.mode === 'waveform') return this.analyser.waveformData[indexes[0]];
      else return this.analyser.frequency.data[indexes[0]];
    } else {
      if (this.options.mode === 'waveform')
        return _.mean(indexes.map((i) => this.analyser.waveformData[i]));
      else return _.mean(indexes.map((i) => this.analyser.frequency.data[i]));
    }
  }

  static map(analyser: AudioAnalyser, length: number, options: AudioMappingOptions): AudioMapping;
  static map<T extends HasIndex>(
    analyser: AudioAnalyser,
    array: T[],
    options: AudioMappingOptions,
  ): AudioMapping;
  static map(analyser: AudioAnalyser, array: [], options: AudioMappingOptions): AudioMapping;
  static map(analyser: AudioAnalyser, arrayOrLength: any[] | number, options: AudioMappingOptions) {
    const array = Array.isArray(arrayOrLength)
      ? arrayOrLength
      : Array.from({ length: arrayOrLength }, (_, i) => ({ index: i }));

    // Defaults fill gaps only — user options win, caller's object stays untouched
    options = d(AudioMappingOptions, options);

    const map = AudioMapping.buildMap(analyser, array, options);

    return new AudioMapping(analyser, map, array, options);
  }

  private static buildMap(
    analyser: AudioAnalyser,
    array: any[],
    options: AudioMappingOptions,
  ): Record<number, number[]> {
    switch (options.strategy) {
      case 'group':
        return AudioMapping.mapByGroup(analyser, array, options);
      case 'normal':
        return indexArrayToArray(array, analyser.frequency.list, options.reverse);
      case 'shuffle':
        return shuffleObject(indexArrayToArray(array, analyser.frequency.list, false));
      default:
        throw new Error('Invalid mapping strategy');
    }
  }

  private static mapByGroup<T extends HasIndex>(
    analyser: AudioAnalyser,
    array: T[],
    { groupProperty, reverseGroups, reverse }: AudioMappingOptions,
  ) {
    let groups = distinct(array.map((v) => v[groupProperty])) as number[];
    groups = reverseGroups ? groups.reverse() : groups;

    const rearranged = groups.reduce((acc, group) => {
      acc.push(...array.filter((v) => v[groupProperty] === group));

      return acc;
    }, []);

    return indexArrayToArray(rearranged, analyser.frequency.list, reverse, true);
  }
}
