import {
  PoseDetectionData,
  PoseDetectionOptions,
} from './poseDetection/index.js';
import { TSRendererOptions } from './TSRenderer.js';
import { PluginOptions } from '@igrajs/core/types/plugins.js';
import {
  BodySegmentationData,
  BodySegmentationOptions,
} from './bodySegmentation/index.js';
import { VideoResourceOptions } from '@igrajs/base/resources/video/index.js';
import { d } from '@igrajs/base/defaults.js';

export type BodyRecognitionOptions = PluginOptions &
  VideoResourceOptions &
  TSRendererOptions & {
    segmentation?: BodySegmentationOptions;
    poseDetection?: PoseDetectionOptions;
  };

export const BodyRecognitionOptions: BodyRecognitionOptions = {
  ...d(PluginOptions),
  ...d(VideoResourceOptions),
  backend: 'webgl',
  segmentation: d(BodySegmentationOptions),
  poseDetection: d(PoseDetectionOptions),
};

export type BodyRecognitionData = {
  segmentation: BodySegmentationData;
  poseDetection: PoseDetectionData;
};

export * from './bodySegmentation/index.js';
export * from './poseDetection/index.js';
