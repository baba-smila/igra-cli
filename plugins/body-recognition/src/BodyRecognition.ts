import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodyRecognitionData } from './types';
import { BodySegmentation } from './bodySegmentation/BodySegmentation';
import { PoseDetection } from './poseDetection/PoseDetection';
import { HandDetection } from './handDetection';
import { mergeDefaults } from '@sacredjs/common/merge';
import { Video, Camera } from '@sacredjs/common/video';
import { TSRenderer } from '@sacredjs/body-recognition/TSRenderer';
import { PluginAPI } from '@sacredjs/frontend/sketch/plugins';
import { BodyRecognitionOptions } from './BodyRecognition.options';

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
  extends TSRenderer<BodyRecognitionData>
  implements PluginAPI
{
  //#region Constructor
  constructor(video: Video, options?: BodyRecognitionOptions) {
    super(mergeDefaults(options, BodyRecognitionOptions), video, 'body');
  }
  //#endregion

  async dispose() {
    super.dispose();

    this.video.dispose();
  }

  //#region Fields

  segmentation: BodySegmentation;
  poseDetection: PoseDetection;
  handDetection: HandDetection;
  declare options: BodyRecognitionOptions;
  //#endregion

  //#region Init
  async init() {
    super.init();

    const useServer = !!this.options.useServer;

    if (!useServer) await this.initVideo();

    const { segmentation, poseDetection, handDetection } = this.options;

    if (segmentation.enabled) {
      this.segmentation = await new BodySegmentation(
        this.video,
        segmentation,
      ).init(useServer);

      this.segmentation.onDataUpdated.subscribe(() => this.updateData());
      this.segmentation.onUpdated.subscribe(() => this.onUpdated.next());
    }
    if (poseDetection?.enabled) {
      this.poseDetection = await new PoseDetection(
        this.video,
        poseDetection,
      ).init(useServer);

      this.poseDetection.onDataUpdated.subscribe(() => this.updateData());
      this.poseDetection.onUpdated.subscribe(() => this.onUpdated.next());
    }
    if (handDetection?.enabled) {
      this.handDetection = await new HandDetection(
        this.video,
        handDetection,
      ).init(useServer);

      this.handDetection.onDataUpdated.subscribe(() => this.updateData());
      this.handDetection.onUpdated.subscribe(() => this.onUpdated.next());
    }

    return this;
  }

  protected getData() {
    return {
      segmentation: this.segmentation?.getData(),
      poseDetection: this.poseDetection?.getData(),
      handDetection: this.handDetection?.getData(),
    };
  }

  //#endregion

  //#region Update
  protected setData(data: BodyRecognitionData) {
    if (this.segmentation) this.segmentation.setData(data.segmentation);
    if (this.poseDetection) this.poseDetection.setData(data.poseDetection);
    if (this.handDetection) this.handDetection.setData(data.handDetection);
  }

  async render() {
    // const { segmentation, poseDetection, handDetection } = this.options;
    // tf.engine().startScope();
    // if (segmentation?.enabled) this.segmentation.update();
    // if (poseDetection?.enabled) this.poseDetection.update();
    // if (handDetection?.enabled) this.handDetection.update();
    // tf.engine().endScope();
  }
  //#endregion
}
