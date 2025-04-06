import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodySegmentation } from './bodySegmentation/BodySegmentation.js';
import { PoseDetection } from './poseDetection/PoseDetection.js';
import { defaults } from '@core/defaults.js';
import { Observer } from './BodyRecognition.types.js';
import _ from 'lodash';
import { PluginAPI } from '@core/internal/types/plugins/Plugin.js';
import { VideoResourceInstance } from '@core/resources/index.js';
import { Vector } from '@core/art/vector.js';
import { Disposable } from '@core/types/Disposable.js';
import {
  BodyRecognitionOptions,
  BodyRecognitionPOVOptions,
} from './BodyRecognition.options.js';

// LOW: Split frontend and backend body recognition or improve frontend performance
//#region Quick creation
export async function createBodyRecognition(
  options?: BodyRecognitionOptions,
  video?: VideoResourceInstance,
) {
  const instance = new BodyRecognition(video, options);

  await instance.init();

  return instance;
}
//#endregion

export class BodyRecognition implements PluginAPI, Disposable {
  //#region Constructor
  constructor(
    public video: VideoResourceInstance,
    options?: BodyRecognitionOptions,
  ) {
    this.options = defaults(options, BodyRecognitionOptions);
  }
  //#endregion

  async dispose() {
    await this.segmentation?.dispose();
    await this.poseDetection?.dispose();
  }

  //#region Fields
  // private systems: BRSystem[] = [];
  segmentation: BodySegmentation;
  poseDetection: PoseDetection;
  options: BodyRecognitionOptions;
  //#endregion

  //#region Init
  async init() {
    const { segmentation, poseDetection } = this.options;

    if (segmentation.enable) {
      this.segmentation = await new BodySegmentation(
        this.video,
        segmentation,
      ).init();
    }
    if (poseDetection?.enable) {
      this.poseDetection = await new PoseDetection(
        this.video,
        poseDetection,
      ).init();
    }

    return this;
  }

  //#endregion

  //#region Observers
  getObservers() {
    this.validatePoseDetection();

    if (!this.poseDetection.poses) return [];

    const observers = this.poseDetection.poses.map((pose) => {
      const observer: Observer = {
        score: pose.score,
        keypoints: pose.keypoints,
      } as any;

      observer.nose = pose.keypoints.find(
        (keypoint) => keypoint.name === 'nose',
      );
      const leftEye = pose.keypoints.find(
        (keypoint) => keypoint.name === 'left_eye',
      );
      const rightEye = pose.keypoints.find(
        (keypoint) => keypoint.name === 'right_eye',
      );
      observer.eyes = {
        left: leftEye,
        right: rightEye,
      };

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

  //#region POV (x, y)
  private _previousPov: Vector;
  pov(
    width?: number, // Display width - used for perspective normalization
    height?: number, // Display height - used for perspective normalization
    options?: BodyRecognitionPOVOptions,
  ) {
    const {
      strategy = 'average',
      invert = true,
      errorThreshold = 0,
      lerp,
      relativeToCenter = false,
    } = options ?? this.options.pov;

    this.validatePoseDetection();

    width = width ?? this.poseDetection.width;
    height = height ?? this.poseDetection.height;

    // Default perspective
    let pov: Vector;

    // Get the noses
    const observers = this.getObservers();

    // Calculate the perspective based on the noses
    if (!observers?.length) pov = new Vector(width / 2, height / 2);
    else {
      const noses = observers.map((c) => c.nose);

      if (strategy === 'middle') {
        // Calculate the average of the x positions
        pov = new Vector(_.meanBy(noses, 'x'), _.meanBy(noses, 'y'));
      } else {
        // Middle nose x position / or first nose
        const middleNose = noses[Math.floor(noses.length / 2)];

        pov = new Vector(middleNose.x, middleNose.y);
      }

      if (
        pov.x < errorThreshold ||
        pov.y < errorThreshold ||
        pov.x > this.poseDetection.width - errorThreshold ||
        pov.y > this.poseDetection.height - errorThreshold
      )
        pov = new Vector(width / 2, height / 2);

      // Normalize the perspective
      pov = new Vector(
        (pov.x / this.poseDetection.width) * width,
        (pov.y / this.poseDetection.height) * height,
      );

      if (invert) pov.x = width - pov.x;
    }

    // Camera is facing the user - invert the perspective
    if (relativeToCenter)
      pov = new Vector(pov.x - width / 2, pov.y - height / 2);

    if (lerp) {
      if (this._previousPov) pov = this._previousPov.lerp(pov, lerp);

      this._previousPov = pov;
    }

    return pov;
  }
  //#endregion

  //#region Distance
  distance({
    strategy = 'center',
  }: {
    strategy: 'center' | 'average'; // Middle observer position or average between observers
  }) {
    // Default distance
    let distance = 0;

    // Get the noses
    const observers = this.getObservers();

    // Calculate the distance based on the noses
    if (!observers?.length) return null;

    if (strategy === 'average') {
      // Calculate the average of the x positions
      distance = _.meanBy(observers, 'distance');
    } else {
      // Middle nose x position / or first nose
      const middleObserver = observers.find((observer) => observer.middle);

      distance = middleObserver.distance;
    }

    return distance;
  }
  //#endregion

  private validatePoseDetection() {
    if (!this.poseDetection)
      throw new Error('Pose detection must be enabled to use this');
  }
}
