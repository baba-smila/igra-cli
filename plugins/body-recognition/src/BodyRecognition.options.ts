import { PoseDetectionOptions } from './poseDetection';
import { HandDetectionOptions } from './handDetection';
import { TSRendererOptions } from '@sacredjs/body-recognition/TSRenderer';
import { CameraOptions } from '@sacredjs/common/video';
import { PluginOptions } from '@sacredjs/frontend/sketch/plugins';
import { BodySegmentationOptions } from './bodySegmentation';

export type BodyRecognitionOptions = PluginOptions &
  CameraOptions &
  TSRendererOptions & {
    segmentation?: BodySegmentationOptions;
    poseDetection?: PoseDetectionOptions;
    handDetection?: HandDetectionOptions;
  };

export const BodyRecognitionOptions: BodyRecognitionOptions = {
  ...CameraOptions,
  backend: 'webgl',
  fps: 5,
};
