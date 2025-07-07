import { shuffleObject } from '@igrajs/core/object.js';
import { AudioAnalyser } from '../analyser/index.js';
import _ from 'lodash';
import { distinct, indexArrayToArray } from '@igrajs/core/array.js';
import { HasIndex } from '@igrajs/core/types/index.js';
import { AudioMappingOptions } from './AudioMapping.options.js';

export class AudioMapping {
  constructor(
    private analyser: AudioAnalyser,
    private map: { [key: number]: number[] },
    private length: number,
    private options: AudioMappingOptions,
  ) {
    this.options = _.cloneDeep(options);
  }

  validate(audio: AudioAnalyser, array: any[], options: AudioMappingOptions) {
    if (this.analyser != audio || !_.isEqual(options, this.options))
      return false;

    return array.length === this.length;
  }

  volume(index: number) {
    const indexes = this.map[index];

    if (this.options.firstFrequencyOnly) {
      if (this.options.mode === 'waveform')
        return this.analyser.waveformData[indexes[0]];
      else return this.analyser.frequency.data[indexes[0]];
    } else {
      if (this.options.mode === 'waveform')
        return _.mean(indexes.map((i) => this.analyser.waveformData[i]));
      else return _.mean(indexes.map((i) => this.analyser.frequency.data[i]));
    }
  }

  static map(
    analyser: AudioAnalyser,
    length: number,
    options: AudioMappingOptions,
  ): AudioMapping;
  static map<T extends HasIndex>(
    analyser: AudioAnalyser,
    array: T[],
    options: AudioMappingOptions,
  ): AudioMapping;
  static map(
    analyser: AudioAnalyser,
    array: [],
    options: AudioMappingOptions,
  ): AudioMapping;
  static map(
    analyser: AudioAnalyser,
    arrayOrLength: any[] | number,
    options: AudioMappingOptions,
  ) {
    const array = Array.isArray(arrayOrLength)
      ? arrayOrLength
      : Array.from({ length: arrayOrLength }, (_, i) => ({ index: i }));

    let map: Record<number, number[]>;

    let values = analyser.frequency.list;

    options = _.merge(options, AudioMappingOptions);

    // values = values.slice(10, values.length - 10); // Remove the first and last 10 frequencies

    switch (options.strategy) {
      case 'group':
        map = AudioMapping.mapByGroup(analyser, array, options);
        break;
      case 'normal':
        map = indexArrayToArray(
          array,
          analyser.frequency.list,
          options.reverse,
        );
        break;
      case 'shuffle':
        map = shuffleObject(
          indexArrayToArray(array, analyser.frequency.list, false),
        );
        break;
      default:
        throw new Error('Invalid mapping strategy');
    }

    return new AudioMapping(analyser, map, array.length, options);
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

    return indexArrayToArray(
      rearranged,
      analyser.frequency.list,
      reverse,
      true,
    );
  }
}
