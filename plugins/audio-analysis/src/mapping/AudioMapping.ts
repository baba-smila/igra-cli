import { shuffleObject } from '@sacredjs/common/object';
import { AudioAnalyser } from '../analyser';
import _ from 'lodash';
import { indexArrayToArray } from '@sacredjs/common/extensions';
import { IHasIndex } from '@sacredjs/common/interfaces';
import { AudioMappingOptions } from './AudioMapping.options';

export class AudioMapping {
  constructor(
    map: { [key: number]: number[] },
    length: number,
    options: AudioMappingOptions,
  ) {
    this._map = map;
    this._length = length;
    this._options = _.cloneDeep(options);
  }

  private _options: AudioMappingOptions;
  private _map: { [key: number]: number[] };
  private _length: number;

  validate(array: any[], options: AudioMappingOptions) {
    if (!_.isEqual(options, this._options)) return false;

    return array.length === this._length;
  }

  vol(audio: AudioAnalyser, index: number) {
    const toIndexes = this._map[index];

    if (this._options.mode === 'waveform') {
      return _.mean(toIndexes.map((i) => audio.waveformData[i]));
    } else {
      return _.mean(toIndexes.map((i) => audio.frequency.data[i]));
    }
  }

  static map(
    analyser: AudioAnalyser,
    length: number,
    options: AudioMappingOptions,
  ): AudioMapping;
  static map<T extends IHasIndex>(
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

    values = values.slice(10, values.length - 10); // Remove the first and last 10 frequencies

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
      case 'shuffle':
        map = shuffleObject(
          indexArrayToArray(array, analyser.frequency.list, false),
        );
        break;
      default:
        throw new Error('Invalid mapping strategy');
    }

    return new AudioMapping(map, array.length, options);
  }

  private static mapByGroup<T extends IHasIndex>(
    analyser: AudioAnalyser,
    array: T[],
    { groupProperty, reverseGroups, reverse }: AudioMappingOptions,
  ) {
    let groups = array.map((v) => v[groupProperty]).distinct() as number[];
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
