import { createSegmenter as createBodySegmenter, toBinaryMask, drawMask, } from '@tensorflow-models/body-segmentation';
import { TSRenderer } from '../TSRenderer.js';
import { defaults } from '@igrajs/base/defaults.js';
import { RGBA } from '@igrajs/core/color/index.js';
import { BodySegmentationOptions } from './BodySegmentation.types.js';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/selfie_segmentation';
export class BodySegmentation extends TSRenderer {
    //#region Constructor
    constructor(video, options) {
        super(defaults(options, BodySegmentationOptions), video);
    }
    //#endregion
    //#region Fields
    segments = [];
    mask;
    segmenter;
    //#endregion
    //#region Initialization
    async init(useServer = false) {
        super.init();
        if (!useServer) {
            const { model, runtime, modelType, modelConfig } = this.options;
            this.segmenter = await createBodySegmenter(model, {
                runtime,
                modelType,
                ...modelConfig,
            });
            this.startInterval();
        }
        return this;
    }
    //#endregion
    //#region Update
    async render() {
        const { mask, render } = this.options;
        this.segments = await this.segmenter.segmentPeople(this.video.imageData);
        if (mask || render)
            await this.createBinaryMask();
        if (render)
            await this.renderSegmentation();
    }
    async getData() {
        return {
            segments: this.segments,
            image: this.context.getImageData(0, 0, this.width, this.height),
            mask: this.mask,
        };
    }
    async setData(data) {
        this.segments = data.segments;
        this.clear();
        this.context.putImageData(data.image, 0, 0);
        this.mask = data.mask;
    }
    //#endregion
    //#region Render Binary & Draw
    async createBinaryMask() {
        const { foreground, background, drawContour, foregroundThreshold, foregroundMaskValues, } = this.options.style;
        this.mask = await toBinaryMask(this.segments, RGBA.resolve(foreground).object, RGBA.resolve(background).object, drawContour, foregroundThreshold, foregroundMaskValues);
    }
    async renderSegmentation() {
        const { opacity, blurAmount, flipHorizontal } = this.options.style;
        this.clear();
        drawMask(this.canvas, new ImageData(this.width, this.height), this.mask, opacity, blurAmount, flipHorizontal);
    }
}
//# sourceMappingURL=BodySegmentation.js.map