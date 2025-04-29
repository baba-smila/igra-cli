import { AnimationSettings } from '@/animation/Animation.types';
import { defaults } from '@igrajs/core/defaults';

const detectionFps = 10;
const animationFps = 24;
const audioResponse = true;
const settings: AnimationSettings = {
  scenes: [],
  baseUrl: 'assets/animation/seb',
  background: '#000000',
  transition: {
    fade: true,
    duration: 2,
  },
  animation: {
    fps: animationFps,
  },
  resources: {
    camera: {
      fps: detectionFps,
    },
    audio: {
      enable: audioResponse,
      source: 'file',
      url: 'assets/audio/time.mp3',
    },
  },
  plugins: {
    audio: {
      enable: audioResponse,
    },
    body: {
      enable: true,
      pov: {
        relativeToCenter: true,
      },
      poseDetection: {
        enable: true,
        fps: detectionFps,
      },
    },
  },
};

export const SebDefaults = defaults(settings, AnimationSettings);
