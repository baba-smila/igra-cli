import { SupportedModels as BodySegSupportedModels, } from '@tensorflow-models/body-segmentation';
import { TSRendererOptions } from '../TSRenderer.js';
export const BodySegmentationOptions = {
    ...TSRendererOptions,
    fps: 5,
    runtime: 'mediapipe',
    modelType: 'general',
    model: BodySegSupportedModels.MediaPipeSelfieSegmentation,
    modelConfig: {
        runtime: 'mediapipe',
        solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation',
    },
    style: {
        background: 'rgba(0, 0, 0, 0)',
        foreground: 'rgba(255, 255, 255, 0.5)',
        drawContour: false,
        foregroundThreshold: 0.6,
        opacity: 1,
        blurAmount: 5,
        flipHorizontal: true,
    },
};
//# sourceMappingURL=BodySegmentation.types.js.map