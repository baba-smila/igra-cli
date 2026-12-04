import { BodyRecognitionPlugin } from '@igrajs/body';
import { sketch } from '@igrajs/core';
import { VideoResource } from '@igrajs/core/resources/video/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

// Settings type the body plugin and the camera resource it reads from.
const settings: SketchSettings<{ body: BodyRecognitionPlugin }, { camera: VideoResource }> = {
  name: '{{name}}',
  animate: true,
  background: '#111',
  resources: {
    camera: { source: 'camera' },
  },
  plugins: {
    // Pose detection is off by default, so enable it to receive landmarks.
    body: { resource: 'camera', poseDetection: { enable: true } },
  },
};

// width and height are canvas dimensions; d2 draws to the canvas; body provides pose landmarks.
export default sketch(
  settings,
  ({ width, height, d2, body }) => {
    // This function runs once per frame; scaleX and scaleY map camera coordinates to the canvas.
    return () => {
      if (!d2 || !body) throw new Error('Body plugin or 2D canvas context is unavailable.');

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
          d2.arc(keypoint.x * scaleX, keypoint.y * scaleY, 4, 0, Math.PI * 2);
          d2.fill();
        }
      }
    };
  },
  // Register the plugin and resource classes used by the settings above.
  { plugins: { body: BodyRecognitionPlugin }, resources: { camera: VideoResource } },
);
