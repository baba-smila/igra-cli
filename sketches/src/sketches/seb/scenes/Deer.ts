import { SceneOptions } from '@/animation/Scene.types';

export const DeerScene: SceneOptions = {
  name: 'Deer',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  layers: [
    {
      // Layer 0
      name: 'Stars',
      file: 'stars.webm',
      audioResponse: {
        enable: true,
        by: 'high',
        scale: 1,
      },
    },
    {
      // Layer 1
      name: 'Blurry moving buildings',
      file: 'blurryBuildings.webm',
      audioResponse: {
        enable: true,
        by: 'high',
        translateY: -100,
      },
    },
    {
      // Layer 2
      name: 'Deer',
      scale: 0.5,
      position: {
        axis: 'x',
      },
      file: 'deer.webm',
      video: {
        playbackRate: 10,
      },
    },
    {
      // Layer 3
      name: 'Moving buildings',
      file: 'buildings.webm',
      audioResponse: {
        enable: true,
        by: 'high',
        translateY: 100,
      },
    },
  ],
};
