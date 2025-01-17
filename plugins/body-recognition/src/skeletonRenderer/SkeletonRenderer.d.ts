import { Pose, SupportedModels } from '@tensorflow-models/pose-detection';
import { SkeletonDrawerOptions } from './SkeletonRenderer.options.js';
import { Renderer } from '@igrajs/base/class/Renderer.js';
import { Video } from '@igrajs/base/resources/index.js';
export declare class SkeletonRenderer extends Renderer {
    constructor(model: SupportedModels, video: Video, options?: SkeletonDrawerOptions);
    model: SupportedModels;
    poses: Pose[];
    options: SkeletonDrawerOptions;
    scatterGLContainer: HTMLElement;
    scatterGLHasInitialized: boolean;
    init(): Promise<this>;
    private resizeScatter;
    getData(): Promise<void>;
    setData(data: any): Promise<void>;
    render(poses?: Pose[]): Promise<void>;
    /**
     * Draw the keypoints and skeleton on the video.
     * @param poses A list of poses to render.
     */
    private drawPoses;
    /**
     * Draw the keypoints and skeleton on the video.
     * @param pose A pose with keypoints to render.
     */
    private drawPose;
    /**
     * Draw the keypoints on the video.
     * @param keypoints A list of keypoints.
     */
    private drawKeypoints;
    private drawKeypoint;
    /**
     * Draw the skeleton of a body on the video.
     * @param keypoints A list of keypoints.
     */
    private drawSkeleton;
}
//# sourceMappingURL=SkeletonRenderer.d.ts.map