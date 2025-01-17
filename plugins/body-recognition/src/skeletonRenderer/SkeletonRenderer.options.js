import { randomColor, randomColors, } from '@igrajs/core/color/index.js';
import { RendererOptions } from '@igrajs/base/class/Renderer.js';
export const SkeletonDrawerOptions = {
    ...RendererOptions,
    render3D: false,
    enableTracking: true,
    scoreThreshold: 0.5,
    style: {
        lineWidth: 2,
        defaultRadius: 5,
        // scatter: {
        //   polyline: {
        //     defaultOpacity: 1,
        //     deselectedOpacity: 1,
        //   },
        // },
        leftFill: randomColor(),
        rightFill: randomColor(),
        middleFill: randomColor(),
        strokeArray: randomColors(3),
    },
    // scatter: {
    //   rotateOnStart: true,
    //   selectenable: false,
    //   anchorPoints: [
    //     [0, 0, 0],
    //     [0, 1, 0],
    //     [-1, 0, 0],
    //     [-1, -1, 0],
    //   ],
    // },
};
//# sourceMappingURL=SkeletonRenderer.options.js.map