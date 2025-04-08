import { Scene } from '@/animation/Scene';

export const Two: Scene = {
  layers: [
    {
      // Layer 0
      name: 'Stars',
      audioResponse: {
        enable: true,
        by: 'quarter',
        scale: 1,
      },
    },
    {
      // Layer 1
      name: 'Blurry moving buildings',
      offset: {
        y: -200,
      },
    },
    {
      // Layer 2
      name: 'Deer',
      scale: 0.5,
      position: 'center',
      pov: false,
      offset: {
        y: -150,
      },
      videoOptions: {
        playbackRate: 10,
      },
    },
    {
      // Layer 3
      name: 'Moving buildings',
    },
  ],
};
