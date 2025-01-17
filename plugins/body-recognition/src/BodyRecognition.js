import '@tensorflow/tfjs-core';
// import * as tf from '@tensorflow/tfjs';
import { BodySegmentation } from './bodySegmentation/BodySegmentation.js';
import { PoseDetection } from './poseDetection/PoseDetection.js';
import { defaults } from '@igrajs/base/defaults.js';
import { Camera } from '@igrajs/base/resources/index.js';
import { BodyRecognitionOptions, } from './BodyRecognition.types.js';
import { Updatable } from '@igrajs/base/class/Updatable.js';
// TODO: Split frontend and backend body recognition or improve frontend performance
//#region Quick creation
export async function createBodyRecognition(options, video) {
    if (!video)
        video = new Camera(options);
    const instance = new BodyRecognition(video, options);
    await instance.init();
    return instance;
}
//#endregion
// CONSIDER: UpdatableContainer
export class BodyRecognition extends Updatable {
    video;
    //#region Constructor
    constructor(video, options) {
        super(defaults(options, BodyRecognitionOptions), 'body');
        this.video = video;
    }
    //#endregion
    async dispose() {
        await super.dispose();
        await this.segmentation?.dispose();
        await this.poseDetection?.dispose();
    }
    //#region Fields
    // private systems: BRSystem[] = [];
    segmentation;
    poseDetection;
    //#endregion
    //#region Init
    async init() {
        super.init();
        const useServer = !!this.options.useServer;
        const { segmentation, poseDetection } = this.options;
        if (segmentation.enable) {
            this.segmentation = await new BodySegmentation(this.video, segmentation).init(useServer);
            this.segmentation.onDataUpdated.subscribe(() => this.updateData());
            this.segmentation.onUpdated.subscribe(() => this.onUpdated.next());
        }
        if (poseDetection?.enable) {
            this.poseDetection = await new PoseDetection(this.video, poseDetection).init(useServer);
            this.poseDetection.onDataUpdated.subscribe(() => this.updateData());
            this.poseDetection.onUpdated.subscribe(() => this.onUpdated.next());
        }
        return this;
    }
    async getData() {
        return {
            segmentation: await this.segmentation?.getData(),
            poseDetection: await this.poseDetection?.getData(),
        };
    }
    //#endregion
    //#region Update
    async setData(data) {
        if (this.segmentation)
            this.segmentation.setData(data.segmentation);
        if (this.poseDetection)
            this.poseDetection.setData(data.poseDetection);
    }
}
//# sourceMappingURL=BodyRecognition.js.map