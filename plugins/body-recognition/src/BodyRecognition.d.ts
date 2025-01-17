import '@tensorflow/tfjs-core';
import { BodySegmentation } from './bodySegmentation/BodySegmentation.js';
import { PoseDetection } from './poseDetection/PoseDetection.js';
import { Video } from '@igrajs/base/resources/index.js';
import { PluginAPI } from '@igrajs/core/types/plugins.js';
import { BodyRecognitionData, BodyRecognitionOptions } from './BodyRecognition.types.js';
import { Updatable } from '@igrajs/base/class/Updatable.js';
export declare function createBodyRecognition(options?: BodyRecognitionOptions, video?: Video): Promise<BodyRecognition>;
export declare class BodyRecognition extends Updatable<BodyRecognitionData> implements PluginAPI {
    video: Video;
    constructor(video: Video, options?: BodyRecognitionOptions);
    dispose(): Promise<void>;
    segmentation: BodySegmentation;
    poseDetection: PoseDetection;
    options: BodyRecognitionOptions;
    init(): Promise<this>;
    getData(): Promise<BodyRecognitionData>;
    setData(data: BodyRecognitionData): Promise<void>;
}
//# sourceMappingURL=BodyRecognition.d.ts.map