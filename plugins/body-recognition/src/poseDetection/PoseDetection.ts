import {
  Keypoint,
  Pose,
  PoseDetector,
  createDetector,
} from '@tensorflow-models/pose-detection';
import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer.js';
import { defaults } from '@core/defaults.js';
import { TSRenderer } from '../TSRenderer.js';
import { PoseDetectionOptions } from './PoseDetection.options.js';
import _ from 'lodash';
import { VideoResourceInstance } from '@core/resources/index.js';


export class PoseDetection extends TSRenderer {
  //#region Constructor
  constructor(video: VideoResourceInstance, options?: PoseDetectionOptions) {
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
  async init() {
    super.init();

    const { model, modelConfig } = this.options;

    this.detector = await createDetector(model, modelConfig);
    this.renderer = new SkeletonRenderer(
      model,
      this.video,
      this.options.rendererOptions,
    );
    this.canvas = this.renderer.canvas;

    this.startInterval();

    return this;
  }
  //#endregion

  //#region Update
  async render() {
    const { render } = this.options;

    this.poses = await this.detector.estimatePoses(this.video.element);

    if (render) await this.renderSkeleton();
  }
  //#endregion

  //#region Draw
  async renderSkeleton() {
    this.renderer.render(this.poses);
    this.canvas = this.renderer.canvas;
  }
  //#endregion
}
