import {
  createSegmenter as createBodySegmenter,
  toBinaryMask,
  drawMask,
  BodySegmenter,
} from '@tensorflow-models/body-segmentation';
import { TSRenderer } from '../TSRenderer.js';
import { defaults } from '@core/defaults.js';
import { RGBA } from '@core/art/style/color/index.js';
import { BodySegmentationOptions } from './BodySegmentation.types.js';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/selfie_segmentation';
import { Segmentation } from '@tensorflow-models/pose-detection/dist/shared/calculators/interfaces/common_interfaces.js';
import { VideoResourceInstance } from '@core/resources/index.js';

// if (typeof ImageData == 'undefined') {
//   // @ts-ignore
//   global.ImageData = require('canvas').ImageData;
// }

export type BodySegmentationData = {
  segments: Segmentation[];
  image: ImageData;
  mask: ImageData;
};

export class BodySegmentation extends TSRenderer<BodySegmentationData> {
  //#region Constructor
  constructor(video: VideoResourceInstance, options?: BodySegmentationOptions) {
    super(defaults(options, BodySegmentationOptions), video);
  }
  //#endregion

  //#region Fields

  segments: Segmentation[] = [];
  mask?: ImageData;
  segmenter: BodySegmenter;
  declare options: BodySegmentationOptions;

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

    this.segments = await this.segmenter.segmentPeople(this.video.element);

    if (mask || render) await this.createBinaryMask();
    if (render) await this.renderSegmentation();
  }

  async getData() {
    return {
      segments: this.segments,
      image: this.context.getImageData(0, 0, this.width, this.height) as any,
      mask: this.mask,
    };
  }

  async setData(data: BodySegmentationData) {
    this.segments = data.segments;
    this.clear();
    this.context.putImageData(data.image, 0, 0);
    this.mask = data.mask;
  }

  //#endregion

  //#region Render Binary & Draw
  async createBinaryMask() {
    const {
      foreground,
      background,
      drawContour,
      foregroundThreshold,
      foregroundMaskValues,
    } = this.options.style;

    this.mask = await toBinaryMask(
      this.segments,
      RGBA.resolve(foreground).object,
      RGBA.resolve(background).object,
      drawContour,
      foregroundThreshold,
      foregroundMaskValues,
    );
  }

  async renderSegmentation() {
    const { opacity, blurAmount, flipHorizontal } = this.options.style;

    this.clear();
    drawMask(
      this.canvas as any,
      new ImageData(this.width, this.height),
      this.mask,
      opacity,
      blurAmount,
      flipHorizontal,
    );
  }
  //#endregion
}
