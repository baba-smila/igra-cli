import { PoseDetectionOptions } from './poseDetection/index.js';
import { TSRendererOptions } from './TSRenderer.js';
import { BodySegmentationOptions } from './bodySegmentation/index.js';
import { d } from '@core/defaults.js';
import { PluginOptions } from '@core/internal/types/plugins/index.js';

export type BodyRecognitionOptions = PluginOptions &
  TSRendererOptions & {
    segmentation?: BodySegmentationOptions;
    poseDetection?: PoseDetectionOptions;
    pov?: BodyRecognitionPOVOptions;
  };

export type BodyRecognitionPOVOptions = {
  strategy?: 'middle' | 'average'; // Middle person or average of all people
  invert?: boolean; // Camera is facing the user
  errorThreshold?: number; // Error threshold for x and y
  lerp?: number; // Lerp value for smoothing
  relativeToCenter?: boolean; // Relative to center of the canva
};

export const BodyRecognitionOptions: BodyRecognitionOptions = {
  ...d(PluginOptions),
  ...d(TSRendererOptions),
  backend: 'webgl',
  segmentation: d(BodySegmentationOptions),
  poseDetection: d(PoseDetectionOptions),
  pov: {
    strategy: 'middle',
    invert: true,
    errorThreshold: 50,
  },
};

export * from './bodySegmentation/BodySegmentation.options.js';
export * from './poseDetection/PoseDetection.options.js';
