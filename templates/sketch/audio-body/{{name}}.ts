import { AudioPlugin } from '@igrajs/audio';
import { BodyRecognitionPlugin } from '@igrajs/body';
import { sketch } from '@igrajs/core';
import { AudioResource } from '@igrajs/core/resources/audio/index.js';
import { VideoResource } from '@igrajs/core/resources/video/index.js';
import type { SketchSettings } from '@igrajs/core/types/sketch/index.js';

interface AudioBodySketchSettings extends SketchSettings<
  { audio: AudioPlugin; body: BodyRecognitionPlugin },
  { audio: AudioResource; camera: VideoResource }
> {
  sensitivity: number;
}

const settings: AudioBodySketchSettings = {
  name: '{{name}}',
  animate: true,
  background: '#080814',
  sensitivity: 1,
  resources: {
    audio: {
      source: 'microphone',
      sampleRate: 48000,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
    camera: {
      source: 'camera',
      resolution: '640x480',
      mute: true,
    },
  },
  plugins: {
    audio: {
      resource: 'audio',
      interval: 33,
      bpm: false,
    },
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
  ({ width, height, d2, settings: sketchSettings, audio, body }) => {
    return () => {
      if (!d2 || !audio || !body) {
        throw new Error('A plugin or 2D canvas context is unavailable.');
      }

      const rms = Math.max(
        0,
        Math.min(1, Number(audio.metrics.rms ?? 0) * sketchSettings.sensitivity),
      );

      d2.fillStyle = '#080814';
      d2.fillRect(0, 0, width, height);

      const observers = body.getObservers();
      const videoWidth = body.video.width || 640;
      const videoHeight = body.video.height || 480;
      const scaleX = width / videoWidth;
      const scaleY = height / videoHeight;
      const centerX = width / 2;
      const centerY = height / 2;

      d2.lineWidth = 2;
      d2.strokeStyle = `rgba(111, 130, 255, ${0.35 + rms * 0.65})`;
      d2.beginPath();
      d2.arc(centerX, centerY, Math.min(width, height) * (0.1 + rms * 0.12), 0, Math.PI * 2);
      d2.stroke();

      d2.fillStyle = '#55e6cf';
      for (const observer of observers) {
        for (const keypoint of observer.keypoints) {
          if ((keypoint.score ?? 1) < 0.35) continue;
          const x = keypoint.x * scaleX;
          const y = keypoint.y * scaleY;
          d2.beginPath();
          d2.arc(x, y, 3 + rms * 8, 0, Math.PI * 2);
          d2.fill();
        }
      }

      d2.fillStyle = '#fff';
      d2.font = '14px monospace';
      d2.textAlign = 'center';
      d2.fillText('AUDIO + BODY', centerX, 32);
      d2.fillStyle = '#a9a7c7';
      d2.font = '12px monospace';
      d2.fillText(
        observers.length
          ? `RMS ${rms.toFixed(2)}`
          : 'Allow microphone and camera access; step into view',
        centerX,
        height - 24,
      );
    };
  },
  {
    plugins: {
      audio: AudioPlugin,
      body: BodyRecognitionPlugin,
    },
    resources: {
      audio: AudioResource,
      camera: VideoResource,
    },
    bindings: {
      sensitivity: { min: 0.1, max: 3, step: 0.1 },
    },
  },
);
