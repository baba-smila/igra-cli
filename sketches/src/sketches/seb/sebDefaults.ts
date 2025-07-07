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
      enable: false,
      fps: detectionFps,
      device: 1,
    },
    audio: {
      enable: audioResponse,
      source: 'microphone',
      url: 'assets/audio/time.mp3',
    },
  },
  plugins: {
    audio: {
      enable: audioResponse,
      advanced: {
        contrastIntensity: 0.8,
      },
    },
    body: {
      enable: false,
      pov: {
        relativeToCenter: true,
      },
      poseDetection: {
        enable: false,
        fps: detectionFps,
      },
    },
  },
};

export const SebDefaults = defaults(settings, AnimationSettings);
