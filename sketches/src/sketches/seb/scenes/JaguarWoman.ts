import { SceneOptions } from '@/animation/Scene.types';

export const JaguarWomanScene: SceneOptions = {
  name: 'JaguarWoman',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  layers: [
    {
      // Layer 0
      name: 'Jaguar Woman',
      file: 'woman.webm',
      scale: 'fit',
      offset: [-200, -200],
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 6,
      },
    },
    {
      // Layer 0
      name: 'Jaguar Woman',
      file: 'woman.webm',
      scale: 'fit',
      offset: [-100, -100],
      opacity: 0.6,
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 4,
      },
    },
    {
      // Layer 0
      name: 'Jaguar Woman',
      file: 'woman.webm',
      scale: 'fit',
      opacity: 0.2,
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 2,
      },
    },
  ],
};
