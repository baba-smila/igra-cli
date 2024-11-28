import {
  BodyPixModelConfig,
  SupportedModels as BodySegSupportedModels,
  MediaPipeSelfieSegmentationMediaPipeModelConfig,
  MediaPipeSelfieSegmentationTfjsModelConfig,
} from '@tensorflow-models/body-segmentation';
import { TSRendererOptions } from '@sacredjs/body-recognition/TSRenderer';
import { ColorParam } from '@sacredjs/frontend/color';
import { CameraOptions } from '@sacredjs/common/video';

export type BodySegmentationOptions = CameraOptions &
  TSRendererOptions & {
    mask?: boolean;
    runtime?: 'mediapipe' | 'tfjs';
    modelType?: 'general' | 'landscape';
    model?: BodySegSupportedModels;
    modelConfig?:
      | MediaPipeSelfieSegmentationMediaPipeModelConfig
      | MediaPipeSelfieSegmentationTfjsModelConfig
      | BodyPixModelConfig;
    style?: {
      foreground?: ColorParam;
      background?: ColorParam;
      drawContour?: boolean;
      foregroundThreshold?: number;
      foregroundMaskValues?: number[];
      opacity?: number;
      blurAmount?: number;
      flipHorizontal?: boolean;
    };
  };

export const BodySegmentationOptions: BodySegmentationOptions = {
  ...TSRendererOptions,
  ...CameraOptions,
  runtime: 'tfjs',
  modelType: 'general',
  model: BodySegSupportedModels.MediaPipeSelfieSegmentation,
  style: {
    background: 'rgba(0, 0, 0, 0)',
    foreground: 'rgba(255, 255, 255, .5)',
    drawContour: false,
    foregroundThreshold: 0.6,
    opacity: 1,
    blurAmount: 5,
    flipHorizontal: true,
  },
};
