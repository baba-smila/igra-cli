import { mergeDefaults } from '@sacredjs/common/merge';
import { Video } from './Video';
import { getDevice } from '@sacredjs/frontend/device';
import { initVideo } from './utils';
import {
  GenericImageData,
  VideoInfo,
  CVVideoSource,
  HTMLVideoSource,
} from './Video.types';
import { createCanvas } from '@sacredjs/common/createCanvas';
import '@andreekeberg/imagedata';
import { isServer } from '@sacredjs/common/state';
import { CameraOptions } from './Camera.options';

export class Camera extends Video {
  constructor(options: CameraOptions) {
    super(mergeDefaults(options, CameraOptions));
  }

  declare options: CameraOptions;

  async createVideoSource() {
    if (isServer) {
      return createCVCameraSource(this.options, (imageData) => {
        this.imageData = imageData;

        this.onFrame.next();
      });
    } else {
      return await createHTMLCameraSource(this.options, (imageData) => {
        this.imageData = imageData;
        this.onFrame.next();
      });
    }
  }

  // protected drawCamera(flip = true) {
  //   this.drawVideo(flip);
  // }
}

export async function createHTMLCameraSource(
  options: CameraOptions,
  onFrame?: (imageData: ImageData) => void,
) {
  const { dimensions, fps, deviceIndex } = options;
  const { context } = createCanvas(dimensions, true);

  let device = await getDevice('video', deviceIndex);

  const mediaStream = await navigator.mediaDevices.getUserMedia({
    video: {
      deviceId: device.deviceId,
      width: dimensions.width,
      height: dimensions.height,
      frameRate: fps,
    },
  });

  const video = document.createElement('video');
  video.width = dimensions.width;
  video.height = dimensions.height;
  video.preload = 'metadata';
  video.autoplay = true;

  const info = await initVideo(video, mediaStream);

  let interval;
  if (onFrame) {
    interval = setInterval(() => {
      context.drawImage(
        video,
        0,
        0,
        info.dimensions.width,
        info.dimensions.height,
      );

      const imageData = context.getImageData(
        0,
        0,
        info.dimensions.width,
        info.dimensions.height,
      );

      onFrame(imageData);
    }, 1000 / options.fps);
  }

  return {
    video,
    mediaStream,
    ...info,
    dispose: () => {
      clearInterval(interval);
    },
  } as HTMLVideoSource;
}

function createCVCameraSource(
  options: CameraOptions,
  onFrame: (buffer: GenericImageData) => void,
): CVVideoSource {
  const { fps, dimensions, deviceIndex } = options;
  const {
    CAP_PROP_FPS,
    CAP_PROP_FRAME_HEIGHT,
    CAP_PROP_FRAME_WIDTH,
    CAP_GSTREAMER,
    imencode,
    VideoCapture,
  } = require('opencv4nodejs');

  const camera = new VideoCapture(deviceIndex, CAP_GSTREAMER);

  camera.set(CAP_PROP_FRAME_WIDTH, dimensions.width);
  camera.set(CAP_PROP_FRAME_HEIGHT, dimensions.height);
  camera.set(CAP_PROP_FPS, fps);

  const info: VideoInfo = {
    dimensions: {
      width: camera.get(CAP_PROP_FRAME_WIDTH),
      height: camera.get(CAP_PROP_FRAME_HEIGHT),
    },
    fps: camera.get(CAP_PROP_FPS),
  };

  const interval = setInterval(() => {
    const frame = camera.read();
    const buffer = imencode('.jpg', frame);

    onFrame({
      colorSpace: 'srgb',
      data: new Uint8ClampedArray(buffer),
      width: info.dimensions.width,
      height: info.dimensions.height,
    });
  }, 1000 / fps);

  return {
    videoCapture: camera,
    ...info,
    dispose: () => clearInterval(interval),
  } as CVVideoSource;
}
