import { DefaultDimensions } from '../../../types';
import { VideoSourceOptions } from '../types';

export type VideoOptions = VideoSourceOptions & {
  enable?: boolean;
};

export const VideoOptions: VideoOptions = {
  ...DefaultDimensions,
  enable: true,
  fps: 30,
};
