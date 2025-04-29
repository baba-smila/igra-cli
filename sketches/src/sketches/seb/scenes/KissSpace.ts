import { SceneOptions } from '@/animation/Scene.types';

export const KissSpaceScene: SceneOptions = {
  name: 'KissSpace',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  duration: 60,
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
      },
    },
    {
      // Layer 0
      name: 'Kiss Space',
      scale: 'fit',
      file: 'kiss.webm',
    },
  ],
};
