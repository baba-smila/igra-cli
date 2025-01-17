import { Pose, PoseDetector } from '@tensorflow-models/pose-detection';
import { SkeletonRenderer } from '../skeletonRenderer/SkeletonRenderer.js';
import { Video } from '@igrajs/base/resources/index.js';
import { TSRenderer } from '../TSRenderer.js';
import { PoseDetectionOptions } from './PoseDetection.types.js';
export type PoseDetectionData = {
    poses: Pose[];
    image: ImageData;
};
export declare class PoseDetection extends TSRenderer<PoseDetectionData> {
    constructor(video: Video, options?: PoseDetectionOptions);
    poses: Pose[];
    detector: PoseDetector;
    renderer: SkeletonRenderer;
    options: PoseDetectionOptions;
    private _perspective;
    perspective({ width, strategy, invert, }: {
        width: number;
        strategy: 'center' | 'average';
        invert: boolean;
    }): number;
    init(useServer?: boolean): Promise<this>;
    render(): Promise<void>;
    getData(): Promise<{
        poses: Pose[];
        image: any;
    }>;
    setData(data: PoseDetectionData): Promise<void>;
    renderSkeleton(): Promise<void>;
}
//# sourceMappingURL=PoseDetection.d.ts.map