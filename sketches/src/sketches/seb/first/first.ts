import { AnimationSettings } from '@/animation/Animation.types';
import { defaults } from '@igrajs/core/defaults';
import { SebDefaults } from '../sebDefaults';
import { seb } from '../sebRun';
import { DeerScene } from '../scenes/Deer';
import { CityFaceScene } from '../scenes/CityFace';
import { LosingTheHeadsScene } from '../scenes/LosingTheHeads';
import { JaguarWomanScene } from '../scenes/JaguarWoman';
import { NoSleepScene } from '../scenes/NoSleep';
import { KissSpaceScene } from '../scenes/KissSpace';
import { SpaceFaceScene } from '../scenes/SpaceFace';

// TODO: Animation
// Scene transition
// - Add transition between scenes
// - Transition effects
// Absolute layer audio response
// Effects (blur, brightness, etc)
// Layer behavior (left-right, up-down, etc)

const settings: AnimationSettings = {
  name: 'First',
  scenes: [
    DeerScene,
    CityFaceScene,
    LosingTheHeadsScene,
    JaguarWomanScene,
    NoSleepScene,
    KissSpaceScene,
    SpaceFaceScene,
  ],
  animation: {
    duration: 150,
  },
};

defaults(settings, SebDefaults);

seb(settings);
