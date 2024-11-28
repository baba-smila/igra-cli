import { VideoInfo } from './Video.types';

export async function initVideo(
  video: HTMLVideoElement,
  mediaStream: MediaStream,
) {
  return new Promise<VideoInfo>((resolve) => {
    video.addEventListener(
      'loadedmetadata',
      () => {
        video.width = video.videoWidth;
        video.height = video.videoHeight;

        const fps = mediaStream.getVideoTracks()[0].getSettings().frameRate;

        resolve({
          dimensions: {
            width: video.videoWidth,
            height: video.videoHeight,
          },
          fps,
        });
      },
      { once: true },
    );
    video.srcObject = mediaStream;
  });
}
