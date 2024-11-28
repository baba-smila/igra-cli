import { AudioAnalyser } from '../analyser';
import _ from 'lodash';
import { AudioMappingOptions } from './types';

export class AudioMap {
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

  volume(audio: AudioAnalyser, index: number) {
    const toIndexes = this._map[index];

    if (this._options.mode === 'waveform') {
      return _.mean(toIndexes.map((i) => audio.waveformData[i]));
    } else {
      return _.mean(toIndexes.map((i) => audio.frequency.data[i]));
    }
  }
}
