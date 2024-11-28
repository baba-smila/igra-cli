import { Dimensions } from '@sacredjs/common/types/Dimensions';
import { IDisposable } from '@sacredjs/common/interfaces';
import { VideoCapture } from 'opencv4nodejs';

export type VideoInfo = {
  dimensions: Dimensions;
  fps: number;
};

export type VideoSource = VideoInfo & IDisposable;

export type HTMLVideoSource = VideoSource & {
  video?: HTMLVideoElement;
  mediaStream?: MediaStream;
};

export type CVVideoSource = VideoSource & {
  videoCapture: VideoCapture;
};

export type GenericImageData = {
  colorSpace: PredefinedColorSpace;
  data: Uint8ClampedArray;
  width: number;
  height: number;
};

export type VideoImage = ImageData | HTMLVideoElement | GenericImageData;
