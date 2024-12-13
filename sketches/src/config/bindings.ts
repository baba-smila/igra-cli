import { AudioMappingStrategy } from '@sacredjs/audio-analysis/mapping';
import { keyObject } from '@sacredjs/common/object';
import { PaneBindings } from '@sacredjs/common/types';
import { SacredTypes } from 'sacred/registry';

export const beforeAfter = {
  before: 'before',
  after: 'after',
};

export const bindings: PaneBindings = {
  'sacred.type': {
    options: SacredTypes.toObject(),
  },
  'audio.file': {
    options: Object.fromEntries(
      new Array(31)
        .fill(0)
        .map((_, i) => `${i + 1}.flac`)
        .map((src) => [src, src]),
    ),
  },
  'sacred*.group': {
    options: keyObject('circle', 'node'),
  },
  'sacred.effects.audio.strategy': {
    options: AudioMappingStrategy.toObject(),
  },
};
