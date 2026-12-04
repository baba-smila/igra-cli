import { BodyRecognitionPlugin } from '@igrajs/body';
import { sketch } from '@igrajs/core';
import { VideoResource } from '@igrajs/core/resources/video/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

interface BodySketchSettings extends SketchSettings<
  { body: BodyRecognitionPlugin },
  { camera: VideoResource }
> {
  pointSize: number;
}

const settings: BodySketchSettings = {
  name: '{{name}}',
  animate: true,
  background: '#071018',
  pointSize: 5,
  resources: {
    camera: {
      source: 'camera',
      resolution: '640x480',
      mute: true,
    },
  },
  plugins: {
    body: {
      resource: 'camera',
      segmentation: { enable: false },
      poseDetection: {
        enable: true,
        fps: 12,
        mediapipeTasks: { modelType: 'lite', numPoses: 1 },
      },
    },
  },
};

export default sketch(
  settings,
  ({ width, height, d2, settings: sketchSettings, body }) => {
    return () => {
      if (!d2 || !body) {
        throw new Error('The body plugin or 2D canvas context is unavailable.');
      }

      d2.fillStyle = '#071018';
      d2.fillRect(0, 0, width, height);
      d2.fillStyle = '#d7f6ed';
      d2.font = '14px monospace';
      d2.textAlign = 'center';
      d2.fillText('BODY / POSE LANDMARKS', width / 2, 32);

      const observers = body.getObservers();
      const videoWidth = body.video.width || 640;
      const videoHeight = body.video.height || 480;
      const scaleX = width / videoWidth;
      const scaleY = height / videoHeight;

      if (observers.length === 0) {
        d2.fillStyle = '#91a5a8';
        d2.font = '12px monospace';
        d2.fillText('Allow camera access and step into view', width / 2, height / 2);
        return;
      }

      d2.fillStyle = '#48e4c2';
      for (const observer of observers) {
        for (const keypoint of observer.keypoints) {
          if ((keypoint.score ?? 1) < 0.35) continue;
          d2.beginPath();
          d2.arc(
            keypoint.x * scaleX,
            keypoint.y * scaleY,
            sketchSettings.pointSize,
            0,
            Math.PI * 2,
          );
          d2.fill();
        }
      }
    };
  },
  {
    plugins: { body: BodyRecognitionPlugin },
    resources: { camera: VideoResource },
    bindings: {
      pointSize: { min: 1, max: 14, step: 1 },
    },
  },
);
