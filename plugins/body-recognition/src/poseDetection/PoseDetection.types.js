import { TSRendererOptions } from '../TSRenderer.js';
import { SupportedModels as PoseDetectSupportedModels, } from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options.js';
import { d } from '@igrajs/base/defaults.js';
export const PoseDetectionOptions = {
    ...TSRendererOptions,
    fps: 10,
    model: PoseDetectSupportedModels.PoseNet,
    rendererOptions: d(SkeletonDrawerOptions),
};
//#endregion
//# sourceMappingURL=PoseDetection.types.js.map