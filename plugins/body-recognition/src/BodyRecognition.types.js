import { PoseDetectionOptions, } from './poseDetection/index.js';
import { PluginOptions } from '@igrajs/core/types/plugins.js';
import { BodySegmentationOptions, } from './bodySegmentation/index.js';
import { VideoResourceOptions } from '@igrajs/base/resources/video/index.js';
import { d } from '@igrajs/base/defaults.js';
export const BodyRecognitionOptions = {
    ...d(PluginOptions),
    ...d(VideoResourceOptions),
    backend: 'webgl',
    segmentation: d(BodySegmentationOptions),
    poseDetection: d(PoseDetectionOptions),
};
export * from './bodySegmentation/index.js';
export * from './poseDetection/index.js';
//# sourceMappingURL=BodyRecognition.types.js.map