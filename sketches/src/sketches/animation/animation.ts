import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { defaults } from '@core/defaults';
import { sketch } from '@core';
import { Settings } from './animation.types.js';
import p5 from 'p5';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { AudioResource, VideoResource } from '@core/resources/index.js';
import { Vector } from '@core/types/class/Vector.js';

const settings: Settings = {
  name: 'Animation',
  animation: {
    rythmScale: 1.001,
    layers: {
      distanceExponent: 1.2,
      count: 4,
      path: '/assets/layers',
      options: [
        {
          // Layer 0
          offset: [0, -320],
        },
        {
          // Layer 1
          offset: [0, 0],
        },
        {
          // Layer 2
          offset: [0, 140],
        },
        {
          // Layer 3
          stick: 'bottom',
          offset: [0, 50],
        },
      ],
    },
  },
  resources: {
    // audio: {
    //   source: 'file',
    //   file: 'assets/audio/time.mp3',
    // },
    video: {
      source: 'camera',
    },
  },
  plugins: {
    body: {
      poseDetection: {
        enable: true,
      },
    },
  },
};

defaults(settings, Settings);

sketch(
  settings,
  async ({ preload, on, update, p, settings, settings: { animation } }) => {
    // TODO: Test preload and events
    // TODO: Add easy key events
    // TODO: Test updating the settings

    const layerUrls = Array.from(
      { length: animation.layers.count },
      (_, i) => `${animation.layers.path}/${i}.png`,
    );

    await preload(...layerUrls);

    on('click', () => {
      settings.canvas.animation.animate = !!settings.canvas.animation.animate;
      update();
    });

    const layers = layerUrls.map((url) => p.loadImage(url));
    const { distanceExponent = 1 } = animation.layers;
    const { perspective: perspectiveOpts } = animation;

    return ({ p, width, height, body }) => {
      p.clear();

      // const observerDistance = body.distance({
      //   strategy: 'center',
      // });

      // console.log(observerDistance / 100);

      let perspective =
        body.perspective({
          strategy: perspectiveOpts?.strategy,
          invert: true,
          width,
          height,
        }) ?? new Vector(width / 2, height / 2);

      for (let layer = 0; layer < animation.layers.count; layer++) {
        const image = layers[layer];
        const layerOptions = animation.layers.options?.[layer] ?? {};

        // Offset
        let { offset, distance, stick } = layerOptions;
        offset = offset ?? [0, 0];

        // Distance
        const amp = distanceExponent; // + (audio.metrics.quarter ? 0.1 : 0);
        // (1 - observerDistance) / 10;
        distance = 1 + (layer * amp + (distance ?? 0)) / 100;

        let layerWidth = distance ? image.width * distance : image.width;

        // Calculate the height based on the width
        let layerHeight = (layerWidth * image.height) / image.width;

        // Calculate the x and y positions
        let x = (width - layerWidth) / 2;

        // Calculate x according to the perspective
        // Default is to invert the perspective - because the illusion is when the user faces the screen
        x +=
          (perspectiveOpts?.invert ? -1 : 1) *
          ((perspective.x - width / 2) *
            (distance - 1) *
            (perspectiveOpts?.exponent ?? 8));

        // Calculate y according to the stick or just center it
        let y: number;
        if (stick == 'center') y = (height - layerHeight) / 2;
        else y = stick == 'top' ? 0 : height - layerHeight;

        // Calculate y according to the perspective
        // Default is to invert the perspective - because the illusion is when the user faces the screen
        y +=
          (perspective.y - height / 2) *
          (distance - 1) *
          (perspectiveOpts?.exponent ?? 8);

        // p.translate(width / 2, height / 2);
        // p.scale(audio.metrics.quarter ? settings.animation.rythmScale : 1);

        // Draw the image - centering it according to its width and height
        p.image(image, x + offset[0], y + offset[1], layerWidth, layerHeight);
      }

      //   p.fill(255, 0, 0, 150);
      //   p.circle(perspective, height / 2, 10);
    };
  },
  {
    resources: {
      // audio: AudioResource,
      video: VideoResource,
    },
    plugins: {
      body: BodyRecognitionPlugin,
      // audio: AudioAnalysisPlugin,
    },
  },
);
