import {
  PoseDetectionData,
  PoseDetectionOptions,
} from './poseDetection/index.js';
import { TSRendererOptions } from './TSRenderer.js';
import {
  BodySegmentationData,
  BodySegmentationOptions,
} from './bodySegmentation/index.js';
import { VideoResourceOptions } from '@core/resources/video/index.js';
import { d } from '@core/defaults.js';
import { IgraPluginOptions } from '@core/index.js';
import { Keypoint } from '@tensorflow-models/pose-detection';

export type BodyRecognitionOptions = IgraPluginOptions &
  VideoResourceOptions &
  TSRendererOptions & {
    segmentation?: BodySegmentationOptions;
    poseDetection?: PoseDetectionOptions;
  };

export const BodyRecognitionOptions: BodyRecognitionOptions = {
  ...d(IgraPluginOptions),
  ...d(VideoResourceOptions),
  backend: 'webgl',
  segmentation: d(BodySegmentationOptions),
  poseDetection: d(PoseDetectionOptions),
};

export type BodyRecognitionData = {
  segmentation: BodySegmentationData;
  poseDetection: PoseDetectionData;
};

export type Observer = {
  nose: Keypoint;
  eyes: Keypoint[];
  leftEye: Keypoint;
  rightEye: Keypoint;
  score: number;
  distance: number;
  ltrPosition: number;
  middle: boolean;
};

export * from './bodySegmentation/index.js';
export * from './poseDetection/index.js';
