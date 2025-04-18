import {
  PoseDetectionOptions,
  PoseDetectionOptionsPaths,
} from './poseDetection/index.js';
import { BodySegmentationOptions } from './bodySegmentation/index.js';
import { d } from '@igrajs/core/defaults.js';
import { PluginOptions } from '@igrajs/core/internal/types/plugins/index.js';
import { LerpEasing, LerpOptions } from '@igrajs/core/math/lerp.js';
import { SketchPaths } from '@igrajs/core/types/sketch/SketchPaths.js';

export type BodyRecognitionOptions = PluginOptions & {
  backend?: 'webgl' | 'webgpu' | 'cpu';
  segmentation?: BodySegmentationOptions;
  poseDetection?: PoseDetectionOptions;
  pov?: BodyRecognitionPOVOptions;
};

export type BodyRecognitionPOVOptions = {
  strategy?: 'firstObserver' | 'middleObserver' | 'average'; // First to enter the camera, middle observer or average of all
  lerp?: LerpOptions; // Lerp value for smoothing
  relativeToCenter?: boolean; // Relative to center of the canvas
  autoCenter?: boolean; // Back to center when no observers
};

export const BodyRecognitionOptions: BodyRecognitionOptions = {
  ...d(PluginOptions),
  enable: true,
  backend: 'webgl',
  segmentation: d(BodySegmentationOptions),
  poseDetection: d(PoseDetectionOptions),
  pov: {
    strategy: 'firstObserver',
  },
};

export const BodyRecognitionOptionsPaths: SketchPaths<BodyRecognitionOptions> =
  {
    breaking: ['*', '!pov*', '!segmentation.style*'],
    bindings: {
      resource: {
        options: null,
      },
      backend: {
        options: ['webgl', 'webgpu', 'cpu'].toObject(),
      },
      pov: {
        strategy: {
          options: ['firstObserver', 'middleObserver', 'average'].toObject(),
        },
        lerp: {
          percent: {
            step: 1,
            min: 0,
            max: 100,
          },
          easing: {
            options: LerpEasing.toObject(),
          },
        },
      },
      poseDetection: PoseDetectionOptionsPaths.bindings,
    },
  };

export * from './bodySegmentation/BodySegmentation.options.js';
export * from './poseDetection/PoseDetection.options.js';
