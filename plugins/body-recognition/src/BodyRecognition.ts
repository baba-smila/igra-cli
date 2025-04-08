import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodySegmentation } from './bodySegmentation/BodySegmentation.js';
import { PoseDetection } from './poseDetection/PoseDetection.js';
import { defaults } from '@core/defaults.js';
import { Observer } from './BodyRecognition.types.js';
import _ from 'lodash';
import { PluginAPI } from '@core/internal/types/plugins/Plugin.js';
import { VideoResourceInstance } from '@core/resources/index.js';
import { Vector } from '@core/math/Vector.js';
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
        pose,
        score: pose.score,
        id: pose.id,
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

    const sortByPosition = observers.sort((a, b) => {
      if (a.nose.x < b.nose.x) return -1;
      if (a.nose.x > b.nose.x) return 1;
      return 0;
    });

    let position = 0;
    for (const observer of sortByPosition) {
      observer.ltrPosition = position++;
      observer.middle =
        observer.ltrPosition === Math.floor(observers.length / 2);
      observer.first = observers.every((o) => o.id >= observer.id);
    }

    return observers;
  }
  //#endregion

  //#region POV (x, y)
  private _currentPov: Vector;
  pov(
    width?: number, // Display width - used for perspective normalization
    height?: number, // Display height - used for perspective normalization
    options?: BodyRecognitionPOVOptions,
  ) {
    if (!this._currentPov) this._currentPov = new Vector(width / 2, height / 2);

    const { strategy, lerp, relativeToCenter, autoCenter } =
      options ?? this.options.pov;
    const video = this.video;

    this.validatePoseDetection();

    width = width ?? video.width;
    height = height ?? video.height;

    // Default perspective
    let pov: Vector;

    // Get the noses
    const observers = this.getObservers();

    // Calculate the perspective based on the noses
    if (!observers?.length) {
      if (autoCenter) pov = new Vector(width / 2, height / 2);
      else return this._currentPov;
    } else {
      switch (strategy) {
        case 'average':
          const noses = observers.map((c) => c.nose);
          pov = new Vector(_.meanBy(noses, 'x'), _.meanBy(noses, 'y'));
          break;
        case 'middleObserver':
          const middleObserver = observers.find((observer) => observer.middle);
          pov = new Vector(middleObserver.nose.x, middleObserver.nose.y);
          break;
        case 'firstObserver':
          const firstObserver = observers.find((observer) => observer.first);
          pov = new Vector(firstObserver.nose.x, firstObserver.nose.y);
          break;
      }
    }

    pov.x = Math.max(0, Math.min(pov.x, video.width));
    pov.y = Math.max(0, Math.min(pov.y, video.height));

    // Normalize the perspective
    pov = new Vector(
      (pov.x / video.width) * width,
      (pov.y / video.height) * height,
    );

    if (relativeToCenter)
      pov = new Vector(pov.x - width / 2, pov.y - height / 2);

    pov.z = this.distance;

    if (lerp) pov = this._currentPov.lerp(pov, lerp.percent, lerp.easing);

    this._currentPov = pov;

    return pov;
  }
  //#endregion

  //#region Distance
  get distance() {
    const { strategy = 'first' } = this.options.pov;

    // Default distance
    let distance = 0;

    // Get the noses
    const observers = this.getObservers();

    // Calculate the distance based on the noses
    if (!observers?.length) return null;

    switch (strategy) {
      case 'average':
        distance = _.meanBy(observers, 'distance');
        break;
      case 'middleObserver':
        const middleObserver = observers.find((observer) => observer.middle);
        distance = middleObserver.distance;
        break;
      case 'firstObserver':
        const firstObserver = observers.find((observer) => observer.first);
        distance = firstObserver.distance;
        break;
    }

    return distance;
  }
  //#endregion

  private validatePoseDetection() {
    if (!this.poseDetection)
      throw new Error('Pose detection must be enabled to use this');
  }
}
