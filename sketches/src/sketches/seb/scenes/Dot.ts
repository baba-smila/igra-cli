import { SceneOptions } from '@/animation/Scene.types';

export const DotScene: SceneOptions = {
  name: 'Dot',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  // duration: 60,
  layers: [
    {
      // Layer 0
      name: 'Dot',
      file: 'motion.mp4',
      scale: 'cover',
      audioResponse: {
        enable: true,
        by: 'low',
        scale: 15,
        opacity: 1,
        rotate: 2,
      },
    },
  ],
};
