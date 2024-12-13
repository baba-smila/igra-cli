import {
  BodyPixModelConfig,
  SupportedModels as BodySegSupportedModels,
  MediaPipeSelfieSegmentationMediaPipeModelConfig,
  MediaPipeSelfieSegmentationTfjsModelConfig,
} from '@tensorflow-models/body-segmentation';
import { TSRendererOptions } from '../TSRenderer';
import { ColorParam } from '@sacredjs/frontend/color';

export type BodySegmentationOptions = TSRendererOptions & {
  mask?: boolean;
  runtime?: 'mediapipe' | 'tfjs';
  modelType?: 'general' | 'landscape';
  model?: BodySegSupportedModels;
  modelConfig?:
    | MediaPipeSelfieSegmentationMediaPipeModelConfig
    | MediaPipeSelfieSegmentationTfjsModelConfig;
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
  fps: 5,
  runtime: 'mediapipe',
  modelType: 'general',
  model: BodySegSupportedModels.MediaPipeSelfieSegmentation,
  modelConfig: {
    runtime: 'mediapipe',
    solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation',
  },
  style: {
    background: 'rgba(0, 0, 0, 0)',
    foreground: 'rgba(255, 255, 255, 0.5)',
    drawContour: false,
    foregroundThreshold: 0.6,
    opacity: 1,
    blurAmount: 5,
    flipHorizontal: true,
  },
};
