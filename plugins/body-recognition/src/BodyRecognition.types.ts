import { PoseDetectionData, PoseDetectionOptions } from './poseDetection';
import { TSRendererOptions } from './TSRenderer';
import { PluginOptions } from '@sacredjs/frontend/sketch/plugins';
import {
  BodySegmentationData,
  BodySegmentationOptions,
} from './bodySegmentation';
import { VideoResourceOptions } from '@sacredjs/common/resources/video';
import d from '@sacredjs/common/defaults';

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

export * from './bodySegmentation';
export * from './poseDetection';
