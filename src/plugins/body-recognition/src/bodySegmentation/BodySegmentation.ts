import {
  createSegmenter as createBodySegmenter,
  toBinaryMask,
  drawMask,
  BodySegmenter,
} from '@tensorflow-models/body-segmentation';
import { Segmentation } from '@tensorflow-models/body-segmentation/dist/shared/calculators/interfaces/common_interfaces';
import { Video } from '@sacredjs/common/video';
import { TSRenderer } from '@sacredjs/body-recognition/TSRenderer';
import { mergeDefaults } from '@sacredjs/common/merge';
import { RGBA } from '@sacredjs/frontend/color';
import { BodySegmentationOptions } from './BodySegmentation.options';

if (typeof ImageData == 'undefined') {
  // @ts-ignore
  global.ImageData = require('canvas').ImageData;
}

export type BodySegmentationData = {
  segments: Segmentation[];
  image: ImageData;
  mask: ImageData;
};

export class BodySegmentation extends TSRenderer<BodySegmentationData> {
  //#region Constructor
  constructor(video: Video, options?: BodySegmentationOptions) {
    super(mergeDefaults(options, BodySegmentationOptions), video);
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

      await this.initVideo();

      this.segmenter = await createBodySegmenter(model, {
        runtime,
        modelType,
        ...modelConfig,
      });

      this.video.onFrame.subscribe(() => this.update());
    }

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    const { mask, render } = this.options;

    this.segments = await this.segmenter.segmentPeople(this.video.imageData);

    if (mask || render) await this.createBinaryMask();
    if (render) await this.renderSegmentation();
  }

  getData(): BodySegmentationData {
    return {
      segments: this.segments,
      image: this.context.getImageData(
        0,
        0,
        this.dimensions.width,
        this.dimensions.height,
      ) as any,
      mask: this.mask,
    };
  }

  setData(data: BodySegmentationData): void {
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
      new ImageData(this.dimensions.width, this.dimensions.height),
      this.mask,
      opacity,
      blurAmount,
      flipHorizontal,
    );
  }
  //#endregion
}
