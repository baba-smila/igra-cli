import { AnimationSettings } from '@/animation/AnimationSettings';
import { defaults } from '@igrajs/core/defaults';
import { SebDefaults } from '../sebDefaults';
import { seb } from '../sebRun';
import { One } from './scenes/1';
import { Two } from './scenes/2';

// TODO: Animation
// Scene transition
// - Add transition between scenes
// - Transition effects
// Absolute layer audio response
// Effects (blur, brightness, etc)
// Layer behavior (left-right, up-down, etc)

const settings: AnimationSettings = {
  name: 'First',
  scenes: [One, Two],
  animation: {
    duration: 10,
  },
};

defaults(settings, SebDefaults);

seb(settings);
