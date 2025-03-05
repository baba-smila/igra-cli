import { TSRendererOptions } from '../TSRenderer.js';
import {
  BlazePoseMediaPipeModelConfig,
  BlazePoseTfjsModelConfig,
  InputResolution,
  MoveNetModelConfig,
  PosenetModelConfig,
  QuantBytes,
  SupportedModels,
  TrackerType,
  movenet,
} from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options.js';
import { d } from '@core/defaults.js';
import {
  PoseNetArchitecture,
  PoseNetOutputStride,
  MobileNetMultiplier,
} from '@tensorflow-models/pose-detection/dist/posenet/types.js';
import { io } from '@tensorflow/tfjs';
import { TrackerConfig } from '@tensorflow-models/pose-detection/dist/calculators/interfaces/config_interfaces.js';

//#region Defaults
export type PoseDetectionOptions = TSRendererOptions & {
  model?: SupportedModels;
  modelConfig?: PoseDetectionModelConfig;
  rendererOptions?: SkeletonDrawerOptions;
};

// Combine all different model configs
// | PosenetModelConfig
// | BlazePoseTfjsModelConfig
// | BlazePoseMediaPipeModelConfig
// | MoveNetModelConfig
// and add the different string options as actual typed options
export interface PoseDetectionModelConfig {
  runtime?: 'tfjs' | 'mediapipe';
  solutionPath?: string;
  detectorModelUrl?: string | io.IOHandler;
  landmarkModelUrl?: string | io.IOHandler;
  architecture?: PoseNetArchitecture;
  outputStride?: PoseNetOutputStride;
  inputResolution?: InputResolution;
  multiplier?: MobileNetMultiplier;
  quantBytes?: QuantBytes;
  enableSmoothing?: boolean;
  modelType?:
    | 'SinglePose.Lightning'
    | 'SinglePose.Thunder'
    | 'MultiPose.Lightning';
  modelUrl?: string | io.IOHandler;
  minPoseScore?: number;
  multiPoseMaxDimension?: number;
  enableTracking?: boolean;
  trackerType?: TrackerType;
  trackerConfig?: TrackerConfig;
}

// TODO: Add pose detection predefined configs - like 'accurate', 'fast', 'default'
// export const PercisionPoseDetectionConfig = {};

export const PoseDetectionOptions: PoseDetectionOptions = {
  ...TSRendererOptions,
  fps: 10,
  model: SupportedModels.MoveNet,
  modelConfig: {
    modelType: 'SinglePose.Lightning',
    enableSmoothing: true,
  },
  rendererOptions: d(SkeletonDrawerOptions),
};
//#endregion
