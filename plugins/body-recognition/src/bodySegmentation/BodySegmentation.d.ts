import { BodySegmenter } from '@tensorflow-models/body-segmentation';
import { Segmentation } from '@tensorflow-models/body-segmentation/dist/shared/calculators/interfaces/common_interfaces.js';
import { Video } from '@igrajs/base/resources/index.js';
import { TSRenderer } from '../TSRenderer.js';
import { BodySegmentationOptions } from './BodySegmentation.types.js';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/selfie_segmentation';
export type BodySegmentationData = {
    segments: Segmentation[];
    image: ImageData;
    mask: ImageData;
};
export declare class BodySegmentation extends TSRenderer<BodySegmentationData> {
    constructor(video: Video, options?: BodySegmentationOptions);
    segments: Segmentation[];
    mask?: ImageData;
    segmenter: BodySegmenter;
    options: BodySegmentationOptions;
    init(useServer?: boolean): Promise<this>;
    render(): Promise<void>;
    getData(): Promise<{
        segments: Segmentation[];
        image: any;
        mask: ImageData;
    }>;
    setData(data: BodySegmentationData): Promise<void>;
    createBinaryMask(): Promise<void>;
    renderSegmentation(): Promise<void>;
}
//# sourceMappingURL=BodySegmentation.d.ts.map