import { VideoOptions } from '../Video.options';

export type CameraOptions = VideoOptions & {
  device?: number;
};

export const CameraOptions: CameraOptions =  {
  ...VideoOptions,
  device: 0,
};
