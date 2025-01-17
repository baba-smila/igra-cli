import { DefaultDimensions } from '../../../types/index.js';
import { VideoSourceOptions } from '../types.js';

export type VideoOptions = VideoSourceOptions & {
  enable?: boolean;
};

export const VideoOptions: VideoOptions = {
  ...DefaultDimensions,
  enable: true,
  fps: 30,
};
