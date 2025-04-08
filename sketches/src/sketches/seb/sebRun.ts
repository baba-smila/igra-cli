import { AnimationSettings } from '@/animation/AnimationSettings';
import { sketch } from '@core';
import { RGBA } from '@core/art/style';
import { VideoResource, AudioResource } from '@core/resources';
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
    }) => {
      const { pov: povSettings, beat, camera: cameraSettings } = settings;
      const animation = new Animation(settings);
      const povColor = povSettings?.cursor?.render
        ? RGBA.resolve(povSettings.cursor?.color)?.string
        : null;
      const beatColor = beat?.render ? RGBA.resolve(beat?.color)?.string : null;

      await animation.init(sketchContext);

      return ({ time }) => {
        const pov = body.pov(width, height);

        animation.render(context, time, audio, pov);

        // POV Cursor
        if (povSettings?.cursor?.render) {
          d2.save();
          d2.translate(center.x, center.y);
          d2.translate(pov.x, pov.y);
          d2.fillStyle = povColor;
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
          d2.fillStyle = beatColor;
          if (audio.metrics.half) d2.fillRect(20, 20, beat.size, beat.size);
          if (audio.metrics.whole) d2.fillRect(70, 20, beat.size, beat.size);
        }

        if (cameraSettings?.render) {
          const position = cameraSettings.position;
          const camWidth = cameraSettings.width;
          const camHeight = camWidth * (camera.height / camera.width);

          d2.drawImage(
            camera.currentFrame,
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
