import { SupportedModels as PoseDetectSupportedModels } from '@tensorflow-models/pose-detection';
import { TSRendererOptions } from '@sacredjs/body-recognition/TSRenderer';
import {
  BlazePoseMediaPipeModelConfig,
  BlazePoseTfjsModelConfig,
  MoveNetModelConfig,
  SupportedModels as PoseDetectModels,
  PosenetModelConfig,
} from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options';
import { CameraOptions } from '@sacredjs/common/video';

//#region Defaults
export type PoseDetectionOptions = CameraOptions &
  TSRendererOptions & {
    model?: PoseDetectModels;
    modelConfig?:
      | PosenetModelConfig
      | BlazePoseTfjsModelConfig
      | BlazePoseMediaPipeModelConfig
      | MoveNetModelConfig;
    rendererOptions?: SkeletonDrawerOptions;
  };

export const PoseDetectionOptions: PoseDetectionOptions = {
  ...CameraOptions,
  ...TSRendererOptions,
  model: PoseDetectSupportedModels.PoseNet,
  rendererOptions: SkeletonDrawerOptions,
};
//#endregion
