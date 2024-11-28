import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer';
import { mergeDefaults } from '@sacredjs/common/merge';
import { Video } from '@sacredjs/common/video';
import { TSRenderer } from '@sacredjs/body-recognition/TSRenderer';
import { HandDetectionOptions } from './HandDetection.options';

export type HandDetectionData = {
  // poses: Pose[];
  image: ImageData;
};

export class HandDetection extends TSRenderer<HandDetectionData> {
  //#region Constructor
  constructor(video: Video, options?: HandDetectionOptions) {
    super(mergeDefaults(options, HandDetectionOptions), video);
  }
  //#endregion

  //#region Fields

  // poses: Pose[];
  // detector: PoseDetector;
  renderer: SkeletonRenderer;
  declare options: HandDetectionOptions;
  //#endregion

  //#region Initialization
  async init(useServer = false) {
    super.init();

    if (!useServer) {
      // const { model, modelConfig } = this.options;
      // await this.video.init();
      // // this.detector = await createDetector(model, modelConfig);
      // this.renderer = new SkeletonRenderer(model, this.options.rendererOptions);
      // this.canvas = this.renderer.canvas;
      // this.video.onFrame.subscribe(() => this.update());
    }

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    const { draw } = this.options;

    // this.poses = await this.detector.estimatePoses(this.video.image);

    if (draw) await this.draw();
  }

  getData(): HandDetectionData {
    return {
      // poses: this.poses,
      image: this.context.getImageData(
        0,
        0,
        this.dimensions.width,
        this.dimensions.height,
      ) as any,
    };
  }

  setData(data: HandDetectionData): void {
    // this.poses = data.poses;
    this.clear();
    this.context.putImageData(data.image, 0, 0);
  }
  //#endregion

  //#region Draw
  async draw() {
    // this.renderer.draw(this.poses);
    this.canvas = this.renderer.canvas;
  }
  //#endregion
}
