import {
  ColorParam,
  randomColor,
  randomColors,
} from '@igrajs/core/art/style/color/index.js';
import { RendererOptions } from '@igrajs/core/types/class/Renderer.js';

export type SkeletonDrawerOptions = RendererOptions & {
  render3D?: boolean;
  enableTracking?: boolean;
  scoreThreshold?: number;
  // scatter?: ScatterGLParams;
  style?: {
    lineWidth?: number;
    defaultRadius?: number;
    leftFill: ColorParam;
    rightFill: ColorParam;
    middleFill: ColorParam;
    strokeArray?: ColorParam[];
    // scatter?: ScatterStyles;
  };
  // anchorPoints?: Points;
};

export const SkeletonDrawerOptions: SkeletonDrawerOptions = {
  ...RendererOptions,
  render: false,
  render3D: false,
  enableTracking: true,
  scoreThreshold: 0.5,
  style: {
    lineWidth: 2,
    defaultRadius: 5,
    // scatter: {
    //   polyline: {
    //     defaultOpacity: 1,
    //     deselectedOpacity: 1,
    //   },
    // },
    leftFill: 'rgba(255, 0, 0, 0.5)',
    rightFill: 'rgba(0, 255, 0, 0.5)',
    middleFill: 'rgba(0, 0, 255, 0.5)',
    strokeArray: [
      'rgba(255, 0, 0, 0.5)',
      'rgba(0, 255, 0, 0.5)',
      'rgba(0, 0, 255, 0.5)',
    ],
  },
  // scatter: {
  //   rotateOnStart: true,
  //   selectenable: false,
  //   anchorPoints: [
  //     [0, 0, 0],
  //     [0, 1, 0],
  //     [-1, 0, 0],
  //     [-1, -1, 0],
  //   ],
  // },
};
