import {
  Pose,
  PoseDetector,
  createDetector,
} from '@tensorflow-models/pose-detection';
import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer.js';
import { defaults } from '@igrajs/base/defaults.js';
import { Video } from '@igrajs/base/resources/index.js';
import { TSRenderer } from '../TSRenderer.js';
import { PoseDetectionOptions } from './PoseDetection.types.js';
import _ from 'lodash';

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

  private _perspective: number;
  perspective({
    width,
    strategy = 'center',
    invert = true,
  }: {
    width: number; // Display width - used for perspective normalization
    strategy: 'center' | 'average'; // Middle nose x position or average
    invert: boolean; // Camera is facing the user
  }) {
    width = width ?? this.width;

    // Default perspective
    let perspective = width / 2;

    // Get the noses
    const noses = this.poses?.map((pose) =>
      pose.keypoints.find((keypoint) => keypoint.name === 'nose'),
    );

    // Calculate the perspective based on the noses
    if (noses?.length) {
      const avgScore = _.meanBy(noses, 'score');

      if (avgScore < 0.2) return this._perspective ?? perspective;

      if (strategy === 'average') {
        // Calculate the average of the x positions
        perspective = _.meanBy(noses, 'x');
      } else {
        // Middle nose x position / or first nose
        perspective = noses[Math.floor(noses.length / 2)].x;
      }

      if (perspective < 0 || perspective > this.width)
        return this._perspective ?? perspective;
    } else return this._perspective ?? perspective;

    // Normalize the perspective
    if (width != this.width) perspective = (perspective / this.width) * width;

    // Camera is facing the user - invert the perspective
    if (invert) perspective = width - perspective;

    return (this._perspective = perspective);
  }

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
