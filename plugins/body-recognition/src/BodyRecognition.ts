import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodySegmentation } from './bodySegmentation/BodySegmentation.js';
import { PoseDetection } from './poseDetection/PoseDetection.js';
import { defaults } from '@core/defaults.js';
import { Video, Camera } from '@core/resources/index.js';
import { IgraPluginAPI } from '@core/main/index.js';
import {
  BodyRecognitionData,
  BodyRecognitionOptions,
  Observer,
} from './BodyRecognition.types.js';
import { Updatable } from '@core/types/classes/Updatable.js';
import { Vector } from '@core/index.js';
import _ from 'lodash';

// LOW: Split frontend and backend body recognition or improve frontend performance
//#region Quick creation
export async function createBodyRecognition(
  options?: BodyRecognitionOptions,
  video?: Video,
) {
  if (!video) video = new Camera(options);

  const instance = new BodyRecognition(video, options);

  await instance.init();

  return instance;
}
//#endregion

export class BodyRecognition
  extends Updatable<BodyRecognitionData>
  implements IgraPluginAPI
{
  //#region Constructor
  constructor(
    public video: Video,
    options?: BodyRecognitionOptions,
  ) {
    super(defaults(options, BodyRecognitionOptions), 'body');
  }
  //#endregion

  async dispose() {
    await super.dispose();
    await this.segmentation?.dispose();
    await this.poseDetection?.dispose();
  }

  //#region Fields
  // private systems: BRSystem[] = [];
  segmentation: BodySegmentation;
  poseDetection: PoseDetection;
  declare options: BodyRecognitionOptions;
  //#endregion

  //#region Init
  async init() {
    super.init();

    const useServer = !!this.options.useServer;

    const { segmentation, poseDetection } = this.options;

    if (segmentation.enable) {
      this.segmentation = await new BodySegmentation(
        this.video,
        segmentation,
      ).init(useServer);

      this.segmentation.onDataUpdated.subscribe(() => this.updateData());
      this.segmentation.onUpdated.subscribe(() => this.onUpdated.next());
    }
    if (poseDetection?.enable) {
      this.poseDetection = await new PoseDetection(
        this.video,
        poseDetection,
      ).init(useServer);

      this.poseDetection.onDataUpdated.subscribe(() => this.updateData());
      this.poseDetection.onUpdated.subscribe(() => this.onUpdated.next());
    }

    return this;
  }

  async getData() {
    return {
      segmentation: await this.segmentation?.getData(),
      poseDetection: await this.poseDetection?.getData(),
    } as BodyRecognitionData;
  }

  //#endregion

  //#region Update
  async setData(data: BodyRecognitionData) {
    if (this.segmentation) this.segmentation.setData(data.segmentation);
    if (this.poseDetection) this.poseDetection.setData(data.poseDetection);
  }
  //#endregion

  //#region Observers
  get observers() {
    this.validatePoseDetection();

    const observers = this.poseDetection.poses.map((pose) => {
      const observer: Observer = {} as any;

      observer.nose = pose.keypoints.find(
        (keypoint) => keypoint.name === 'nose',
      );
      const leftEye = (observer.leftEye = pose.keypoints.find(
        (keypoint) => keypoint.name === 'left_eye',
      ));
      const rightEye = (observer.rightEye = pose.keypoints.find(
        (keypoint) => keypoint.name === 'right_eye',
      ));
      observer.eyes = [observer.leftEye, observer.rightEye];
      observer.score =
        ((observer.leftEye?.score ?? 0) +
          (observer.rightEye?.score ?? 0) +
          (observer.nose?.score ?? 0)) /
        3;

      if (leftEye && rightEye) {
        const eyeDistance = Math.sqrt(
          Math.pow(leftEye.x - rightEye.x, 2) +
            Math.pow(leftEye.y - rightEye.y, 2),
        );

        // Known average distance between human eyes in cm
        const avgEyeDistanceCm = 6.3;

        // Focal length of the camera (this needs to be calibrated for your specific camera)
        const focalLength = 4; // Example value, you need to calibrate this

        // Distance from camera in cm
        const distanceFromCamera =
          (avgEyeDistanceCm * focalLength) / eyeDistance;

        observer.distance = distanceFromCamera * 100;
      }

      return observer;
    });

    let position = 0;
    for (const observer of observers.sort((a, b) => a.nose.x - b.nose.x)) {
      observer.ltrPosition = position++;
      observer.middle =
        observer.ltrPosition === Math.floor(observers.length / 2);
    }

    return observers;
  }
  //#endregion

  //#region Perspective (x, y)
  private _perspective: Vector;

  perspective({
    width,
    height,
    strategy = 'center',
    invert = true,
  }: {
    width?: number; // Display width - used for perspective normalization
    height?: number; // Display height - used for perspective normalization
    strategy: 'center' | 'average'; // Middle nose x position or average
    invert: boolean; // Camera is facing the user
  }) {
    this.validatePoseDetection();

    width = width ?? this.poseDetection.width;
    height = height ?? this.poseDetection.height;

    // Default perspective
    let perspective = new Vector(width / 2, height / 2);

    // Get the noses
    const observers = this.observers;

    // Calculate the perspective based on the noses
    if (observers?.length) {
      const noses = observers.map((c) => c.nose);
      const avgScore = _.meanBy(noses, 'score');

      if (avgScore < 0.2) return this._perspective ?? perspective;

      if (strategy === 'average') {
        // Calculate the average of the x positions
        perspective = new Vector(_.meanBy(noses, 'x'), _.meanBy(noses, 'y'));
      } else {
        // Middle nose x position / or first nose
        const middleNose = noses[Math.floor(noses.length / 2)];

        perspective = new Vector(middleNose.x, middleNose.y);
      }

      if (
        perspective.x < 0 ||
        perspective.y < 0 ||
        perspective.x > this.poseDetection.width ||
        perspective.y > this.poseDetection.height
      )
        return this._perspective ?? perspective;
    } else return this._perspective ?? perspective;

    // Normalize the perspective
    perspective = new Vector(
      (perspective.x / this.poseDetection.width) * width,
      (perspective.y / this.poseDetection.height) * height,
    );

    // Camera is facing the user - invert the perspective
    if (invert) {
      perspective = perspective.invert(width, height);
    }

    return (this._perspective = perspective);
  }
  //#endregion

  //#region Distance
  private _distance: number;
  distance({
    strategy = 'center',
  }: {
    strategy: 'center' | 'average'; // Middle observer position or average between observers
  }) {
    // Default distance
    let distance = 0;

    // Get the noses
    const observers = this.observers;

    // Calculate the distance based on the noses
    if (observers?.length) {
      const avgScore = _.meanBy(observers, 'score');

      if (avgScore < 0.2) return this._distance ?? distance;

      if (strategy === 'average') {
        // Calculate the average of the x positions
        distance = _.meanBy(observers, 'distance');
      } else {
        // Middle nose x position / or first nose
        const middleObserver = observers.find((observer) => observer.middle);

        distance = middleObserver.distance;
      }
    }

    return (this._distance = distance);
  }
  //#endregion

  private validatePoseDetection() {
    if (!this.poseDetection)
      throw new Error('Pose detection must be enabled to use this');
  }
}
