import {
  ColorParam,
  randomColor,
  randomColors,
} from '@igrajs/core/color/index.js';
import { RendererOptions } from '@igrajs/base/class/Renderer.js';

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
    leftFill: randomColor(),
    rightFill: randomColor(),
    middleFill: randomColor(),
    strokeArray: randomColors(3),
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
