import { AnimationSettings } from '@/animation/AnimationSettings';
import { defaults } from '@igrajs/core/defaults';

const detectFps = 10;
const settings: AnimationSettings = {
  background: '#000000',
  pov: {
    enable: true,
    render: false,
    cursor: {
      render: false,
      size: 5,
      color: 'white',
    },
  },
  beat: {
    render: true,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  camera: {
    // render: true,
  },
  resources: {
    camera: {
      fps: detectFps,
      device: 'Life',
    },
    audio: {
      enable: false,
      source: 'file',
      mute: false,
      url: '/assets/audio/time.mp3',
    },
  },
  plugins: {
    audio: {
      enable: false,
    },
    body: {
      enable: true,
      pov: {
        lerp: {
          percent: 10,
          easing: 'linear',
        },
        relativeToCenter: true,
      },
      poseDetection: {
        enable: true,
        fps: detectFps,
      },
    },
  },
};

export const SebDefaults = defaults(settings, AnimationSettings);
