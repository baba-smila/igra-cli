import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options.js';
import { d } from '@core/defaults.js';
import {
  PoseNetArchitecture,
  PoseNetOutputStride,
  MobileNetMultiplier,
} from '@tensorflow-models/pose-detection/dist/posenet/types.js';
import { io } from '@tensorflow/tfjs';
import { TrackerConfig } from '@tensorflow-models/pose-detection/dist/calculators/interfaces/config_interfaces.js';
import { SketchPathOptions } from '@igrajs/core/types/sketch/SketchPathOptions.js';
import { objectFromKeys } from '@igrajs/core/object.js';
import { RendererOptions } from '@igrajs/core/types/class/Renderer.js';
import {
  QuantBytes,
  SupportedModels,
  TrackerType,
} from '@tensorflow-models/pose-detection';

//#region Defaults
export type PoseDetectionOptions = RendererOptions & {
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
  modelUrl?: string | io.IOHandler;
  enableSmoothing?: boolean;
  moveNet?: PoseDetectionMoveNetModelConfig;
  poseNet?: PoseDetectionPoseNetModelConfig;
  blazePose?: PoseDetectionBlazePoseModelConfig;
}

export type PoseDetectionBlazePoseModelConfig = {
  modelType?: 'full' | 'heavy' | 'lite';
  runtime?: 'tfjs' | 'mediapipe';
  detectorModelUrl?: string | io.IOHandler;
  landmarkModelUrl?: string | io.IOHandler;
  maxContinuousChecks?: number;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
  enableSegmentation?: boolean;
  smoothSegmentation?: boolean;
};

export type PoseDetectionMoveNetModelConfig = {
  modelType?:
    | 'SinglePose.Lightning'
    | 'MultiPose.Lightning'
    | 'SinglePose.Thunder';
  enableTracking?: boolean;
  trackerType?: TrackerType;
  trackerConfig?: TrackerConfig;
  minPoseScore?: number;
  multiPoseMaxDimension?: number;
};

export type PoseDetectionPoseNetModelConfig = {
  architecture?: PoseNetArchitecture;
  outputStride?: PoseNetOutputStride;
  multiplier?: MobileNetMultiplier;
  quantBytes?: QuantBytes;
  maxPoses?: number;
  flipHorizontal?: boolean;
  scoreThreshold?: number;
  nmsRadius?: number;
};

export const PoseDetectionOptions: PoseDetectionOptions = {
  ...RendererOptions,
  fps: 24,
  model: SupportedModels.MoveNet,
  modelConfig: {
    moveNet: {
      modelType: 'SinglePose.Lightning',
      enableTracking: true,
      trackerType: TrackerType.BoundingBox,
      minPoseScore: 0.5,
      multiPoseMaxDimension: 512,
      trackerConfig: {
        maxAge: 5,
        maxTracks: 10,
        minSimilarity: 0.3,
        boundingBoxTrackerParams: {},
        keypointTrackerParams: {
          keypointConfidenceThreshold: 0.3,
          keypointFalloff: [0.5, 0.5],
          minNumberOfKeypoints: 5,
        },
      },
    },
    blazePose: {
      modelType: 'full',
      runtime: 'mediapipe',
      maxContinuousChecks: 5,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
      enableSegmentation: false,
      smoothSegmentation: false,
    },
    poseNet: {
      architecture: 'MobileNetV1',
      outputStride: 16,
      multiplier: 0.75,
      quantBytes: 2,
      maxPoses: 1,
      flipHorizontal: false,
      scoreThreshold: 0.5,
      nmsRadius: 20,
    },
  },
  rendererOptions: d(SkeletonDrawerOptions),
};

export const PoseDetectionOptionsPaths: SketchPathOptions<PoseDetectionOptions> =
  {
    bindings: {
      model: {
        options: objectFromKeys(SupportedModels),
      },
      modelConfig: {
        moveNet: {
          modelType: {
            options: [
              'SinglePose.Lightning',
              'SinglePose.Thunder',
              'MultiPose.Lightning',
            ].toObject(),
          },
          trackerType: {
            options: objectFromKeys(TrackerType),
          },
        },
        poseNet: {
          architecture: {
            options: ['MobileNetV1', 'ResNet50'].toObject(),
          },
        },
        blazePose: {
          modelType: {
            options: ['full', 'heavy', 'lite'].toObject(),
          },
          runtime: {
            options: ['mediapipe', 'tfjs'].toObject(),
          },
        },
      },
    },
  };
//#endregion
