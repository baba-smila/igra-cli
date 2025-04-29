import { SceneOptions } from '@/animation/Scene.types';

export const LosingTheHeadsScene: SceneOptions = {
  name: 'LosingTheHeads',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  pov: {
    range: 20,
  },
  layers: [
    {
      // Layer 0
      name: 'Losing The Heads',
      file: 'heads.webm',
      position: ['center', 'bottom'],
      offset: [80, -150],
      opacity: 0.25,
      scale: 'fit',
      audioResponse: {
        enable: true,
        by: 'low',
        scale: 2,
      },
      pov: {
        mirror: true,
      },
    },
    {
      // Layer 0
      name: 'Losing The Heads',
      file: 'heads.webm',
      position: ['center', 'bottom'],
      offset: [-80, 0],
      opacity: 0.4,
      scale: 'fit',
      audioResponse: {
        enable: true,
        by: 'mid',
        scale: 2,
      },
      pov: {
        mirror: false,
      },
    },
    {
      // Layer 0
      name: 'Losing The Heads',
      file: 'heads.webm',
      position: ['center', 'bottom'],
      offset: [0, 150],
      scale: 'fit',
      opacity: 0.9,
      audioResponse: {
        enable: true,
        by: 'high',
        scale: 2,
      },
      pov: {
        mirror: true,
      },
    },
  ],
};
