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
  // Common
  solutionPath?: string;
  modelType?:
    | 'SinglePose.Lightning'
    | 'SinglePose.Thunder'
    | 'MultiPose.Lightning'
    | 'light'
    | 'heavy'
    | 'full';
  modelUrl?: string | io.IOHandler;
  enableSmoothing?: boolean;
  // BlazePose related
  runtime?: 'tfjs' | 'mediapipe';
  detectorModelUrl?: string | io.IOHandler;
  landmarkModelUrl?: string | io.IOHandler;
  maxContinuousChecks?: number;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
  enableSegmentation?: boolean;
  smoothSegmentation?: boolean;
  // PoseNet/MobileNet related
  architecture?: PoseNetArchitecture;
  outputStride?: PoseNetOutputStride;
  inputResolution?: InputResolution;
  multiplier?: MobileNetMultiplier;
  quantBytes?: QuantBytes;
  maxPoses?: number;
  flipHorizontal?: boolean;
  scoreThreshold?: number;
  nmsRadius?: number;
  // MoveNet related
  enableTracking?: boolean;
  trackerType?: TrackerType;
  trackerConfig?: TrackerConfig;
  minPoseScore?: number;
  multiPoseMaxDimension?: number;
}

export const PoseDetectionOptions: PoseDetectionOptions = {
  ...TSRendererOptions,
  fps: 24,
  model: SupportedModels.MoveNet,
  modelConfig: {
    modelType: 'MultiPose.Lightning',
    enableTracking: true,
    minPoseScore: 0.4,
    scoreThreshold: 0.4,
    maxPoses: 3,
  },
  rendererOptions: d(SkeletonDrawerOptions),
};
//#endregion
