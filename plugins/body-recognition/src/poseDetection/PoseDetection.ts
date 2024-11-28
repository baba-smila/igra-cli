import {
  Pose,
  PoseDetector,
  createDetector,
} from '@tensorflow-models/pose-detection';
import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer';
import { mergeDefaults } from '@sacredjs/common/merge';
import { Video } from '@sacredjs/common/video';
import { TSRenderer } from '@sacredjs/body-recognition/TSRenderer';
import { PoseDetectionOptions } from './PoseDetection.options';

export type PoseDetectionData = {
  poses: Pose[];
  image: ImageData;
};

export class PoseDetection extends TSRenderer<PoseDetectionData> {
  //#region Constructor
  constructor(video: Video, options?: PoseDetectionOptions) {
    super(mergeDefaults(options, PoseDetectionOptions), video);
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

      await this.initVideo();

      this.detector = await createDetector(model, modelConfig);
      this.renderer = new SkeletonRenderer(model, this.options.rendererOptions);
      this.canvas = this.renderer.canvas;

      this.video.onFrame.subscribe(() => this.update());
    }

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    const { render: draw } = this.options;

    this.poses = await this.detector.estimatePoses(this.video.imageData);

    if (draw) await this.renderSkeleton();
  }

  getData(): PoseDetectionData {
    return {
      poses: this.poses,
      image: this.context.getImageData(
        0,
        0,
        this.dimensions.width,
        this.dimensions.height,
      ) as any,
    };
  }

  setData(data: PoseDetectionData): void {
    this.poses = data.poses;
    this.clear();
    this.context.putImageData(data.image, 0, 0);
  }
  //#endregion

  //#region Draw
  async renderSkeleton() {
    this.renderer.draw(this.poses);
    this.canvas = this.renderer.canvas;
  }
  //#endregion
}
