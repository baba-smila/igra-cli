import { AudioPlugin } from '@igrajs/audio';
import { BodyRecognitionPlugin } from '@igrajs/body';
import { sketch } from '@igrajs/core';
import { AudioResource } from '@igrajs/core/resources/audio/index.js';
import { VideoResource } from '@igrajs/core/resources/video/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

// Settings type both plugins and the microphone and camera resources they use.
const settings: SketchSettings<
  { audio: AudioPlugin; body: BodyRecognitionPlugin },
  { audio: AudioResource; camera: VideoResource }
> = {
  name: '{{name}}',
  animate: true,
  background: '#111',
  resources: {
    audio: { source: 'microphone' },
    camera: { source: 'camera' },
  },
  plugins: {
    audio: { resource: 'audio' },
    // Pose detection is off by default, so enable it to receive landmarks.
    body: { resource: 'camera', poseDetection: { enable: true } },
  },
};

// width and height are canvas dimensions; d2 draws to the canvas; audio and body expose plugin data.
export default sketch(
  settings,
  ({ width, height, d2, audio, body }) => {
    // This function runs once per frame; level controls the size of each pose landmark.
    return () => {
      if (!d2 || !audio || !body) throw new Error('A plugin or 2D canvas context is unavailable.');

      const level = Number(audio.metrics.rms ?? 0);
      const videoWidth = body.video.width || width;
      const videoHeight = body.video.height || height;
      const scaleX = width / videoWidth;
      const scaleY = height / videoHeight;

      d2.fillStyle = '#111';
      d2.fillRect(0, 0, width, height);
      d2.fillStyle = '#48e4c2';

      for (const observer of body.getObservers()) {
        for (const keypoint of observer.keypoints) {
          d2.beginPath();
          d2.arc(keypoint.x * scaleX, keypoint.y * scaleY, 2 + level * 8, 0, Math.PI * 2);
          d2.fill();
        }
      }
    };
  },
  // Register the plugin and resource classes used by the settings above.
  {
    plugins: { audio: AudioPlugin, body: BodyRecognitionPlugin },
    resources: { audio: AudioResource, camera: VideoResource },
  },
);
