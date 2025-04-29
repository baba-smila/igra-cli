import { AnimationSettings } from '@/animation/Animation.types';
import { sketch } from '@igrajs/core';
import { RGBA } from '@igrajs/core/art/style';
import { VideoResource, AudioResource } from '@igrajs/core/resources';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { Animation } from '@/animation/Animation';

export function seb(settings: AnimationSettings) {
  return sketch(
    settings,
    async ({
      context,
      d2,
      sketchContext,
      width,
      height,
      center,
      body,
      audio,
      resources: { camera },
      attach,
    }) => {
      // await attach.pixi();
      const { pov: povSettings, beat, camera: cameraSettings } = settings;
      const animation = new Animation(settings);

      await animation.init(sketchContext);

      return ({ time }) => {
        const pov = body?.getPOV(width, height);

        animation.render(context, time, audio, pov);

        // POV Cursor
        if (povSettings?.cursor?.render) {
          d2.save();
          d2.translate(center.x, center.y);
          d2.translate(pov.x, pov.y);
          d2.fillStyle = RGBA.resolve(povSettings.cursor?.color)?.string;
          d2.beginPath();
          d2.arc(0, 0, povSettings.cursor.size, 0, Math.PI * 2);
          d2.fill();
          d2.restore();
        }

        if (povSettings?.render) {
          // Render the x and y of pov on the left corner of the screen
          d2.fillStyle = 'white';
          d2.font = '20px Arial';
          d2.fillText(`X: ${pov.x.twoDecimals()}`, 10, 20);
          d2.fillText(`Y: ${pov.y.twoDecimals()}`, 10, 40);
          d2.fillText(`Z: ${pov.z?.twoDecimals() ?? '-'}`, 10, 60);
        }

        if (beat?.render && audio) {
          d2.fillStyle = RGBA.resolve(beat?.color)?.string;
          if (audio.metrics.quarter) d2.fillRect(20, 20, beat.size, beat.size);
          if (audio.metrics.half) d2.fillRect(70, 20, beat.size, beat.size);
          if (audio.metrics.whole) d2.fillRect(120, 20, beat.size, beat.size);
        }

        if (cameraSettings?.render) {
          const position = cameraSettings.position;
          const camWidth = cameraSettings.width;
          const camHeight = camWidth * (camera.height / camera.width);
          d2.drawImage(
            camera.element.manipulate((self, d2, canvas) => {
              // Mirror the video onto the canvas
              d2.translate(canvas.width, 0);
              d2.scale(-1, 1);
              d2.drawImage(self, 0, 0, canvas.width, canvas.height);
            }),
            width - camWidth - position[0],
            position[1],
            camWidth,
            camHeight,
          );
        }
      };
    },
    {
      resources: {
        camera: VideoResource,
        audio: AudioResource,
      },
      plugins: {
        body: BodyRecognitionPlugin,
        audio: AudioAnalysisPlugin,
      },
    },
  );
}
