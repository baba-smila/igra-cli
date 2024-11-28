import { Shapes } from '@sacredjs/frontend/shape';
import { CompositeOperation } from '@sacredjs/frontend/composition';
import { PaneBindings } from '@sacredjs/common/types';
import { keyObject } from '@sacredjs/common/object';
import '@sacredjs/common/extensions';
import { AudioMappingStrategy } from '@sacredjs/audio-analysis/mapping';

export const globalBindings: PaneBindings = {
  x: {
    max: 1000,
    min: 0,
  },
  y: {
    max: 1000,
    min: 0,
  },
  name: {
    disabled: true,
  },
  shape: {
    options: Shapes.toObject(),
  },
  opacity: {
    min: 0,
    max: 1,
    step: 0.01,
  },
  vertex: {
    options: keyObject('normal', 'curved'),
  },
  'effects.audio.strategy': {
    options: AudioMappingStrategy.toObject(),
  },
  'composition.timing': {
    options: keyObject('before', 'after'),
  },
  'composition.operation': {
    options: CompositeOperation.toObject(),
  },
  equations: {
    inherit: true,
    textarea: true,
  },
  'equations*.base': {
    inherit: true,
    textarea: false,
  },
};
