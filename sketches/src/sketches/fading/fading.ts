import { BodyDrawing, BodyDrawingOptions } from '@/drawing/BodyDrawing';
import { compose, Composition } from '@igrajs/core/art/composition';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { SketchSettings } from '@igrajs/core/types/sketch';
// import '@igrajs/core/art/equations';
import { d } from '@igrajs/core/defaults';
import { sketch } from '@igrajs/core';
import { AudioResource, VideoResource } from '@igrajs/core/resources';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import * as Tone from 'tone';
import { WaveEffect } from '@igrajs/core/art/effects/WaveEffect';

type Settings = SketchSettings<
  {
    body: BodyRecognitionPlugin;
    audio: AudioAnalysisPlugin;
  },
  {
    audio: AudioResource;
    video: VideoResource;
  },
  {
    wave: WaveEffect;
  }
> & {
  drawBody?: BodyDrawingOptions;
  composition?: Composition;
};

const settings: Settings = {
  name: 'Fading',
  background: null,
  drawBody: d(BodyDrawingOptions),
  composition: d(Composition),
  resources: {
    video: {
      device: 1,
    },
    audio: {
      source: 'microphone',
      url: 'assets/audio/time.mp3',
    },
  },
  effects: {
    wave: {
      enable: false,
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
  async ({ context, body, attach }) => {
    const tone = await attach.tone(Tone);
    let bodyDrawing = new BodyDrawing(context, body, settings.drawBody);
    // FIX: Tone.js is not working
    // const autoFilter = new AutoFilter({
    //   frequency: '8n',
    //   baseFrequency: 100,
    //   octaves: 8,
    // }).toDestination();
    // const noise = new Noise('brown').connect(autoFilter);
    // const fmSynth = new FMSynth().connect(autoFilter);

    // noise
    // noise;
    // start the autofilter LFO
    // noise.start();

    return ({ context, width, height, d2, audio, body, resources }) => {
      compose(
        context,
        settings.composition,
        () => {},
        () => bodyDrawing?.draw(0, 0, width, height),
      );

      // d2.drawImage(resources.video.currentFrame, 0, 0, width, height);
    };
  },
  {
    tone: true,
    plugins: {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    },
    resources: {
      video: VideoResource,
      audio: AudioResource,
    },
    effects: {
      wave: WaveEffect,
    },
  },
);
