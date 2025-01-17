import { TSRendererOptions } from '../TSRenderer.js';
import {
  SupportedModels as PoseDetectSupportedModels,
  BlazePoseMediaPipeModelConfig,
  BlazePoseTfjsModelConfig,
  MoveNetModelConfig,
  SupportedModels as PoseDetectModels,
  PosenetModelConfig,
} from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options.js';
import { d } from '@igrajs/base/defaults.js';

//#region Defaults
export type PoseDetectionOptions = TSRendererOptions & {
  model?: PoseDetectModels;
  modelConfig?:
    | PosenetModelConfig
    | BlazePoseTfjsModelConfig
    | BlazePoseMediaPipeModelConfig
    | MoveNetModelConfig;
  rendererOptions?: SkeletonDrawerOptions;
};

export const PoseDetectionOptions: PoseDetectionOptions = {
  ...TSRendererOptions,
  fps: 10,
  model: PoseDetectSupportedModels.PoseNet,
  rendererOptions: d(SkeletonDrawerOptions),
};
//#endregion
