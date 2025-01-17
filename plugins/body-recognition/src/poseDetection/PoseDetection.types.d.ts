import { TSRendererOptions } from '../TSRenderer.js';
import { BlazePoseMediaPipeModelConfig, BlazePoseTfjsModelConfig, MoveNetModelConfig, SupportedModels as PoseDetectModels, PosenetModelConfig } from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options.js';
export type PoseDetectionOptions = TSRendererOptions & {
    model?: PoseDetectModels;
    modelConfig?: PosenetModelConfig | BlazePoseTfjsModelConfig | BlazePoseMediaPipeModelConfig | MoveNetModelConfig;
    rendererOptions?: SkeletonDrawerOptions;
};
export declare const PoseDetectionOptions: PoseDetectionOptions;
//# sourceMappingURL=PoseDetection.types.d.ts.map