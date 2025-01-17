import { SupportedModels as BodySegSupportedModels, MediaPipeSelfieSegmentationMediaPipeModelConfig, MediaPipeSelfieSegmentationTfjsModelConfig } from '@tensorflow-models/body-segmentation';
import { TSRendererOptions } from '../TSRenderer.js';
import { ColorParam } from '@igrajs/core/color/index.js';
export type BodySegmentationOptions = TSRendererOptions & {
    mask?: boolean;
    runtime?: 'mediapipe' | 'tfjs';
    modelType?: 'general' | 'landscape';
    model?: BodySegSupportedModels;
    modelConfig?: MediaPipeSelfieSegmentationMediaPipeModelConfig | MediaPipeSelfieSegmentationTfjsModelConfig;
    style?: {
        foreground?: ColorParam;
        background?: ColorParam;
        drawContour?: boolean;
        foregroundThreshold?: number;
        foregroundMaskValues?: number[];
        opacity?: number;
        blurAmount?: number;
        flipHorizontal?: boolean;
    };
};
export declare const BodySegmentationOptions: BodySegmentationOptions;
//# sourceMappingURL=BodySegmentation.types.d.ts.map