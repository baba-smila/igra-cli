import { AudioMappingStrategy } from '@igrajs/audio-analysis';
import { objectFromStrings } from '@core/object';
import { SacredTypes } from './sacred/registry';
import { IgraDefaults } from '@core';

import p5 from 'p5';

IgraDefaults.bindings = {
  'sacred.type': {
    options: SacredTypes.toObject(),
  },
  'audio.file': {
    options: ASSETS.audio,
  },
  'sacred*.group': {
    options: objectFromStrings('circle', 'node'),
  },
  'sacred.effects.audio.strategy': {
    options: AudioMappingStrategy.toObject(),
  },
};

export function p5defaults(p: p5) {
  p.disableFriendlyErrors = true;
  p.pixelDensity(1);
  p.angleMode(p.DEGREES);
  p.noStroke();
  p.noFill();
}
