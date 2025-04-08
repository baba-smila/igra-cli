import { PoseDetectionOptions } from './poseDetection/index.js';
import { TSBackend, TSRendererOptions } from './TSRenderer.js';
import { BodySegmentationOptions } from './bodySegmentation/index.js';
import { d } from '@core/defaults.js';
import { PluginOptions } from '@core/internal/types/plugins/index.js';
import { LerpEasing, LerpOptions } from '@igrajs/core/math/lerp.js';
import { SketchPathOptions } from '@igrajs/core/types/sketch/SketchPathOptions.js';

export type BodyRecognitionOptions = PluginOptions &
  TSRendererOptions & {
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

// TODO: BodyRecognition bindings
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

export const BodyRecognitionOptionsPaths: SketchPathOptions<BodyRecognitionOptions> =
  {
    breaking: null,
    live: ['pov*', 'segmentation.style*'],
    bindings: {
      resource: {
        options: null,
      },
      backend: {
        options: TSBackend.toObject(),
      },
      pov: {
        inherit: true,
        strategy: {
          options: ['firstObserver', 'middleObserver', 'average'].toObject(),
        },
        lerp: {
          inherit: true,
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
    },
  };

export * from './bodySegmentation/BodySegmentation.options.js';
export * from './poseDetection/PoseDetection.options.js';
