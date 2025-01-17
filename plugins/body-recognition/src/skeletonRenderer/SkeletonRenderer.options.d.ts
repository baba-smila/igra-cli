import { ColorParam } from '@igrajs/core/color/index.js';
import { RendererOptions } from '@igrajs/base/class/Renderer.js';
export type SkeletonDrawerOptions = RendererOptions & {
    render3D?: boolean;
    enableTracking?: boolean;
    scoreThreshold?: number;
    style?: {
        lineWidth?: number;
        defaultRadius?: number;
        leftFill: ColorParam;
        rightFill: ColorParam;
        middleFill: ColorParam;
        strokeArray?: ColorParam[];
    };
};
export declare const SkeletonDrawerOptions: SkeletonDrawerOptions;
//# sourceMappingURL=SkeletonRenderer.options.d.ts.map