import {
  Pose,
  PoseDetector,
  createDetector,
} from '@tensorflow-models/pose-detection';
import { defaults } from '@igrajs/core/defaults.js';
import { PoseDetectionOptions } from './PoseDetection.options.js';
import { VideoResourceInstance } from '@igrajs/core/resources/index.js';
import { Renderer } from '@igrajs/core/types/class/Renderer.js';

export class PoseDetection extends Renderer {
  //#region Constructor
  constructor(video: VideoResourceInstance, options?: PoseDetectionOptions) {
    super(defaults(options, PoseDetectionOptions), video);
  }
  //#endregion

  //#region Fields

  poses: Pose[];
  detector: PoseDetector;
  // renderer: SkeletonRenderer;
  declare options: PoseDetectionOptions;
  //#endregion

  //#region Initialization
  async init() {
    super.init();

    let { model, modelConfig } = this.options;
    modelConfig = {
      ...modelConfig,
      ...(model == 'MoveNet'
        ? modelConfig.MoveNet
        : model == 'PoseNet'
          ? modelConfig.PoseNet
          : modelConfig.BlazePose),
    };

    delete modelConfig.MoveNet;
    delete modelConfig.PoseNet;
    delete modelConfig.BlazePose;

    this.detector = await createDetector(model, modelConfig);
    // this.renderer = new SkeletonRenderer(
    //   model,
    //   this.video,
    //   this.options.rendererOptions,
    // );
    // this.canvas = this.renderer.canvas;

    this.startInterval();

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    // const { render } = this.options;

    this.poses = await this.detector.estimatePoses(this.video.element);

    // if (render) await this.renderSkeleton();
  }
  //#endregion

  //#region Draw
  // async renderSkeleton() {
  //   this.renderer.render(this.poses);
  //   this.canvas = this.renderer.canvas;
  // }
  //#endregion
}
