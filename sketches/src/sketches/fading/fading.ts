import { BodyDrawing, BodyDrawingOptions } from '@/drawing/BodyDrawing';
import { compose, Composition } from '@core/art/composition';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { SketchSettings } from '@core/types/sketch';
import '@core/art/equations';
import { d } from '@core/defaults';
import { sketch } from '@core';
import { AudioResource, VideoResource } from '@core/resources';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import * as Tone from 'tone';
import { mapRange } from '@tweakpane/core';

type Settings = SketchSettings<
  {
    body: BodyRecognitionPlugin;
    audio: AudioAnalysisPlugin;
  },
  {
    audio: AudioResource;
    video: VideoResource;
  }
> & {
  drawBody?: BodyDrawingOptions;
  composition?: Composition;
};

const settings: Settings = {
  name: 'Fading',
  drawBody: d(BodyDrawingOptions),
  composition: d(Composition),
  resources: {
    video: {
      device: 1,
    },
    audio: {
      source: 'microphone',
      file: 'assets/audio/ice.mp3',
    },
  },
  plugins: {
    body: {
      enable: true,
      poseDetection: {
        enable: true,
      },
      segmentation: {
        enable: true,
        render: true,
        mask: true,
        style: {
          foreground: 'rgba(255, 255, 242, 1)',
          background: 'rgba(0, 0, 0, 170)',
        },
      },
    },
  },
};

sketch(
  settings,
  async ({ context, body }) => {
    let bodyDrawing = new BodyDrawing(context, body, settings.drawBody);
    await Tone.start();
    const autoFilter = new Tone.AutoFilter({
      frequency: '8n',
      baseFrequency: 100,
      octaves: 8,
    }).toDestination();
    const noise = new Tone.Noise('brown').connect(autoFilter);
    const fmSynth = new Tone.FMSynth().connect(autoFilter);

    // noise
    // noise;
    // start the autofilter LFO
    // noise.start();

    return ({ context, width, height, d2, audio, body }) => {
      const perspective = body.perspective({
        width,
        height,
        strategy: 'center',
        invert: true,
      });
      // const scale = 0.3 + perspective.x / width;
      // d2.scale(scale, scale); // Apply scaling
      // Skew the drawing according to the audio volume
      // d2.transform(1, 0, audio.volume, 1, 0, 0);
      d2.translate(width / 2, height / 2); // Translate to the center
      d2.translate(-width / 2, -height / 2);
      d2.translate(width, 0);
      d2.scale(-1, 1);

      compose(
        context,
        settings.composition,
        () => {},
        () => bodyDrawing?.draw(0, 0, width, height),
      );

      if (perspective) {
        noise.start();
        autoFilter.start();
        // Control filter cutoff with head tilt
        noise.volume.value = mapRange(perspective.x, 0, width, -5, -20);
        fmSynth.volume.value = mapRange(perspective.x, 0, width, -20, -5);
        autoFilter.frequency.value = mapRange(perspective.y, 0, height, 0, 10);
        fmSynth.triggerAttackRelease(
          mapRange(perspective.y, 0, height, 200, 400),
          mapRange(perspective.x, 0, width, 0.1, 0.3),
        );
      } else {
        noise.stop();
        autoFilter.stop();
      }

      // body.poseDetection.poses?.forEach((pose) => {
      //   pose.keypoints?.forEach((point) => {
      //     if (point.score > 0.5) {
      //       // Adapt width and height according to canvas's width and height variables
      //       // point.x = point.x * width;
      //       // point.y = point.y * height;

      //       d2.beginPath();
      //       d2.arc(point.x, point.y, 5, 0, 2 * Math.PI);
      //       d2.fillStyle = 'red';
      //       d2.fill();
      //     }
      //   });
      // });

      // compose(
      //   context,
      //   settings.composition,
      //   () => {},
      //   () => bodyDrawing?.draw(0, 0, width, height),
      // );
      // compose(
      //   context,
      //   settings.composition,
      //   () => {},
      //   () => bodyDrawing?.draw(0, 0, width, height),
      // );
      // compose(
      //   context,
      //   settings.composition,
      //   () => {},
      //   () => bodyDrawing?.draw(0, 0, width, height),
      // );
    };
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    },
    resources: {
      video: VideoResource,
      audio: AudioResource,
    },
  },
);
