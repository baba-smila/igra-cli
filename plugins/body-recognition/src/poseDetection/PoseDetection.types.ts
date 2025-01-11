import { SupportedModels as PoseDetectSupportedModels } from '@tensorflow-models/pose-detection';
import { TSRendererOptions } from '../TSRenderer';
import {
  BlazePoseMediaPipeModelConfig,
  BlazePoseTfjsModelConfig,
  MoveNetModelConfig,
  SupportedModels as PoseDetectModels,
  PosenetModelConfig,
} from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options';
import { d } from'@igrajs/common/defaults';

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
