import { VideoOptions } from './Video.options';

export type CameraOptions = VideoOptions & {
  deviceIndex?: number;
};

export const CameraOptions: CameraOptions = {
  ...VideoOptions,
  deviceIndex: 1,
};
