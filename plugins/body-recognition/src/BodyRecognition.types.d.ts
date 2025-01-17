import { PoseDetectionData, PoseDetectionOptions } from './poseDetection/index.js';
import { TSRendererOptions } from './TSRenderer.js';
import { PluginOptions } from '@igrajs/core/types/plugins.js';
import { BodySegmentationData, BodySegmentationOptions } from './bodySegmentation/index.js';
import { VideoResourceOptions } from '@igrajs/base/resources/video/index.js';
export type BodyRecognitionOptions = PluginOptions & VideoResourceOptions & TSRendererOptions & {
    segmentation?: BodySegmentationOptions;
    poseDetection?: PoseDetectionOptions;
};
export declare const BodyRecognitionOptions: BodyRecognitionOptions;
export type BodyRecognitionData = {
    segmentation: BodySegmentationData;
    poseDetection: PoseDetectionData;
};
export * from './bodySegmentation/index.js';
export * from './poseDetection/index.js';
//# sourceMappingURL=BodyRecognition.types.d.ts.map