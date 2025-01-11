import { AudioMappingStrategy } from '@igrajs/audio-analysis/mapping';
import { keyObject } from '@igrajs/common/object';
import { SacredTypes } from 'sacred/registry';
import { IgraDefaults } from '@igrajs/core';
import p5 from 'p5';

IgraDefaults.bindings = {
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

export function p5defaults(p: p5) {
  p.disableFriendlyErrors = true;
  p.pixelDensity(1);
  p.angleMode(p.DEGREES);
  p.noStroke();
  p.noFill();
}
