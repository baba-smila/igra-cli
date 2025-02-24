import {
  Keypoint,
  Pose,
  PoseDetector,
  createDetector,
} from '@tensorflow-models/pose-detection';
import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer.js';
import { defaults } from '@core/defaults.js';
import { Video } from '@core/resources/index.js';
import { TSRenderer } from '../TSRenderer.js';
import { PoseDetectionOptions } from './PoseDetection.types.js';
import _ from 'lodash';
import { Vector } from '@core/index.js';

export type PoseDetectionData = {
  poses: Pose[];
  image: ImageData;
};

export class PoseDetection extends TSRenderer<PoseDetectionData> {
  //#region Constructor
  constructor(video: Video, options?: PoseDetectionOptions) {
    super(defaults(options, PoseDetectionOptions), video);
  }
  //#endregion

  //#region Fields

  poses: Pose[];
  detector: PoseDetector;
  renderer: SkeletonRenderer;
  declare options: PoseDetectionOptions;
  //#endregion

  //#region Initialization
  async init(useServer = false) {
    super.init();

    if (!useServer) {
      const { model, modelConfig } = this.options;

      this.detector = await createDetector(model, modelConfig);
      this.renderer = new SkeletonRenderer(
        model,
        this.video,
        this.options.rendererOptions,
      );
      this.canvas = this.renderer.canvas;

      this.startInterval();
    }

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    const { render } = this.options;

    this.poses = await this.detector.estimatePoses(this.video.imageData);

    if (render) await this.renderSkeleton();
  }

  async getData() {
    return {
      poses: this.poses,
      image: this.context.getImageData(0, 0, this.width, this.height) as any,
    };
  }

  async setData(data: PoseDetectionData) {
    this.poses = data.poses;
    this.clear();
    this.context.putImageData(data.image, 0, 0);
  }
  //#endregion

  //#region Draw
  async renderSkeleton() {
    this.renderer.render(this.poses);
    this.canvas = this.renderer.canvas;
  }
  //#endregion
}
