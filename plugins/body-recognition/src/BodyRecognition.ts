import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodySegmentation } from './bodySegmentation/BodySegmentation';
import { PoseDetection } from './poseDetection/PoseDetection';
import { defaults } from '@sacredjs/common/defaults';
import { Video, Camera } from '@sacredjs/common/resources';
import { PluginAPI } from '@sacredjs/frontend/sketch/plugins';
import {
  BodyRecognitionData,
  BodyRecognitionOptions,
} from './BodyRecognition.types';
import { Updatable } from '@sacredjs/common/class/Updatable';

// TODO: Split frontend and backend body recognition or improve frontend performance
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

interface BRSystem {
  new (video: Video, options: any): any;
  init(useServer: boolean): Promise<any>;
}

// const systems: Record<string, BRSystem> = {
//   segmentation: BodySegmentation,
//   poseDetection: PoseDetection,
// };

// TODO: Generify body recognition
export class BodyRecognition
  extends Updatable<BodyRecognitionData>
  implements PluginAPI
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
}
