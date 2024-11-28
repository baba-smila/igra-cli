import { Dimensions } from '@sacredjs/common/types';

export type VideoOptions = {
  enabled?: boolean;
  dimensions?: Dimensions;
  fps?: number;
};

export const VideoOptions: VideoOptions = {
  enabled: false,
  dimensions: { width: 1024, height: 768 },
  fps: 30,
};
