import { SceneOptions } from '@/animation/Scene.types';

export const NoSleepScene: SceneOptions = {
  name: 'NoSleep',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  layers: [
    {
      // Layer 0
      name: 'Stars',
      file: 'stars.png',
      scale: 'fit',
      repeat: 'x',
      audioResponse: {
        enable: true,
        by: 'low',
        scale: 5,
        rotate: 3,
      },
    },
    {
      // Layer 1
      name: 'Room',
      file: 'room.png',
      scale: 'cover',
      audioResponse: {
        enable: true,
        by: 'mid',
        scale: 5,
        rotate: 0.5,
      },
    },
    {
      // Layer 2
      name: 'Body',
      file: 'body.png',
      scale: 'cover',
      offset: [0, -100],
      audioResponse: {
        enable: true,
        by: 'high',
        scale: 2,
        rotate: -0.5,
      },
    },
  ],
};
