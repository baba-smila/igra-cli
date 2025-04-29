import { SceneOptions } from '@/animation/Scene.types';

export const CityFaceScene: SceneOptions = {
  name: 'CityFace',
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
    },
    {
      // Layer 0
      name: 'Buildings',
      file: 'buildings.png',
      scale: 'cover',
    },
    {
      // Layer 1
      name: 'Projectors',
      file: 'projectors.webm',
      scale: 'fit',
      audioResponse: {
        enable: true,
        by: 'midNhi',
        scale: 2,
      },
    },
    {
      // Layer 3
      name: 'Jaguar',
      file: 'jaguar.png',
      scale: 0.3,
      visible: false,
      behavior: {
        enable: true,
        move: 'right',
      },
      offset: [0, 100],
    },
    {
      // Layer 2
      name: 'Building Face',
      file: 'buildingFace.webm',
      scale: 'fit',
      position: ['center', 'bottom'],
      offset: [0, 150],
    },
  ],
};
