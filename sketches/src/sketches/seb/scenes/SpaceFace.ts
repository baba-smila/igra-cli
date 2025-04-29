import { SceneOptions } from '@/animation/Scene.types';

export const SpaceFaceScene: SceneOptions = {
  name: 'SpaceFace',
  // transition: {
  //   fade: true,
  //   duration: 2,
  // },
  layers: [
    {
      // Layer 0
      name: 'Stars',
      file: 'stars.png',
      // repeat: 'x',
      audioResponse: {
        enable: true,
        by: 'low',
        scale: 5,
      },
    },
    {
      name: 'Moon',
      file: 'moon.png',
      scale: 0.2,
      position: ['right', 'top'],
      offset: [-100, 100],
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 10,
      },
    },
    {
      name: 'Forest',
      file: 'forest.png',
      position: ['left', 'top'],
      offset: [100, 100],
      scale: 0.2,
      visible: false,
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 10,
      },
    },
    {
      name: 'Structure',
      file: 'structure.png',
      position: ['left', 'middle'],
      offset: [100, 0],
      scale: 0.2,
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 10,
      },
    },
    {
      name: 'Flying House',
      file: 'flyingHouse.png',
      scale: 0.2,
      position: ['left', 'bottom'],
      offset: [0, 0],
      behavior: {
        enable: true,
        speed: 3,
        move: 'right',
      },
      audioResponse: {
        enable: true,
        by: 'low',
        translateY: -150,
      },
    },
    {
      name: 'Space Face',
      file: 'spaceFace.webm',
      offset: [0, -40],
      audioResponse: {
        enable: true,
        by: 'hiHi',
        scale: 5,
      },
    },
  ],
};
