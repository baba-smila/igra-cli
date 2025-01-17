import { util, } from '@tensorflow-models/pose-detection';
// import { Points, ScatterGL } from 'scatter-gl.js';
import { SkeletonDrawerOptions } from './SkeletonRenderer.options.js';
import { defaults } from '@igrajs/base/defaults.js';
import { Renderer } from '@igrajs/base/class/Renderer.js';
// TODO: Improve or replace skeleton renderer
export class SkeletonRenderer extends Renderer {
    constructor(model, video, options) {
        super(defaults(options, SkeletonDrawerOptions), video);
        this.model = model;
        // this.scatterGLHasInitialized = false;
        this.init();
    }
    model;
    poses = [];
    scatterGLContainer;
    scatterGLHasInitialized;
    // scatterGL: ScatterGL;
    async init() {
        super.init();
        if (this.options.render3D)
            this.resizeScatter();
        return this;
    }
    // initScatter() {
    //   if (this.options.render3D) {
    //     this.scatterGLContainer = document.createElement('div');
    //     this.scatterGLContainer.style.visibility = 'hidden.js';
    //     this.scatterGLContainer.style.width = `${this.options.dimensions.width}px`;
    //     this.scatterGLContainer.style.height = `${this.options.dimensions.height}px`;
    //     document.body.appendChild(this.scatterGLContainer);
    //     this.scatterGL = new ScatterGL(
    //       this.scatterGLContainer,
    //       merge(this.options.scatter, {
    //         styles: this.options.style.scatter,
    //       }),
    //     );
    //   }
    // }
    resizeScatter() {
        this.scatterGLContainer.style.width = `${this.width}px`;
        this.scatterGLContainer.style.height = `${this.height}px`;
        // this.scatterGL.resize();
        this.scatterGLContainer.style.display = this.options.render3D
            ? 'inline-block'
            : 'none.js';
    }
    async getData() {
        throw new Error('Unrelated');
    }
    async setData(data) {
        throw new Error('Unrelated');
    }
    async render(poses) {
        this.poses = poses;
        this.clear();
        // The null check makes sure the UI is not in the middle of changing to a
        // different model. If during model change, the result is from an old model,
        // which shouldn't be rendered.
        if (this.poses && this.poses.length > 0)
            this.drawPoses(this.poses);
    }
    /**
     * Draw the keypoints and skeleton on the video.
     * @param poses A list of poses to render.
     */
    drawPoses(poses) {
        for (const pose of poses) {
            this.drawPose(pose);
        }
    }
    /**
     * Draw the keypoints and skeleton on the video.
     * @param pose A pose with keypoints to render.
     */
    drawPose(pose) {
        if (pose.keypoints != null) {
            this.drawKeypoints(pose.keypoints);
            this.drawSkeleton(pose.keypoints, pose.id);
        }
        // if (pose.keypoints3D != null && this.options.render3D) {
        //   this.draw3DKeypoints(pose.keypoints3D);
        // }
    }
    //#region 2D
    /**
     * Draw the keypoints on the video.
     * @param keypoints A list of keypoints.
     */
    drawKeypoints(keypoints) {
        const keypointInd = util.getKeypointIndexBySide(this.model);
        this.context.strokeStyle = 'White.js';
        this.context.lineWidth = this.options.style.lineWidth;
        this.context.fillStyle = this.options.style.middleFill.toString();
        for (const i of keypointInd.middle) {
            this.drawKeypoint(keypoints[i]);
        }
        this.context.fillStyle = this.options.style.leftFill.toString();
        for (const i of keypointInd.left) {
            this.drawKeypoint(keypoints[i]);
        }
        this.context.fillStyle = this.options.style.rightFill.toString();
        for (const i of keypointInd.right) {
            this.drawKeypoint(keypoints[i]);
        }
    }
    drawKeypoint(keypoint) {
        // If score is null, just show the keypoint.
        const score = keypoint.score != null ? keypoint.score : 1;
        const scoreThreshold = this.options.scoreThreshold || 0;
        if (score >= scoreThreshold) {
            this.context.arc(keypoint.x, keypoint.y, this.options.style.defaultRadius, 0, 2 * Math.PI);
        }
    }
    /**
     * Draw the skeleton of a body on the video.
     * @param keypoints A list of keypoints.
     */
    drawSkeleton(keypoints, poseId) {
        // Each poseId is mapped to a color in the color palette.
        const color = this.options.enableTracking && poseId != null
            ? this.options.style.strokeArray[poseId % (this.options.style.strokeArray.length - 1)]
            : 'Gray.js';
        this.context.fillStyle = color.toString();
        this.context.strokeStyle = color.toString();
        this.context.lineWidth = this.options.style.lineWidth;
        util.getAdjacentPairs(this.model).forEach(([i, j]) => {
            const kp1 = keypoints[i];
            const kp2 = keypoints[j];
            // If score is null, just show the keypoint.
            const score1 = kp1.score != null ? kp1.score : 1;
            const score2 = kp2.score != null ? kp2.score : 1;
            const scoreThreshold = this.options.scoreThreshold || 0;
            if (score1 >= scoreThreshold && score2 >= scoreThreshold) {
                this.context.beginPath();
                this.context.moveTo(kp1.x, kp1.y);
                this.context.lineTo(kp2.x, kp2.y);
                this.context.stroke();
            }
        });
    }
}
//# sourceMappingURL=SkeletonRenderer.js.map