import { Scene } from '@/animation/Scene';

export const One: Scene = {
  name: 'Deer',
  pov: true,
  transition: {
    fade: true,
    duration: 2,
  },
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
    },
    {
      // Layer 2
      name: 'Deer',
      scale: 0.5,
      position: 'center',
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
