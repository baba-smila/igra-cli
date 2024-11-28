import { TSRendererOptions } from '@sacredjs/body-recognition/TSRenderer';
import { SkeletonDrawerOptions } from '../skeletonRenderer/SkeletonRenderer.options';
import { CameraOptions } from '@sacredjs/common/video';

export type HandDetectionOptions = CameraOptions &
  TSRendererOptions & {
    draw?: boolean;
    rendererOptions?: SkeletonDrawerOptions;
  };

export const HandDetectionOptions: HandDetectionOptions = {
  ...CameraOptions,
  ...TSRendererOptions,
  rendererOptions: SkeletonDrawerOptions,
};
