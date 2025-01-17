import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { defaults } from '@igrajs/base/defaults';
import { igra } from '@igrajs/core';
import { Settings } from './animation.types.js';
import p5 from 'p5';

const settings: Settings = {
  name: 'Animation',
  animation: {
    layers: {
      distanceExponent: 1,
      count: 4,
      path: 'assets/animation',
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
  body: {
    poseDetection: {
      enable: true,
    },
  },
};

defaults(settings, Settings);

igra(
  settings,
  ({ p, settings: { animation } }) => {
    const layers = Array.from({ length: animation.layers.count }, (_, i) =>
      p.loadImage(`${animation.layers.path}/${i}.png`),
    );
    const { distanceExponent: distanceMultiplier = 1 } = animation.layers;
    const { perspective: perspectiveOpts } = animation;

    return ({ p, width, height, body }) => {
      p.clear();

      let perspective = body.poseDetection.perspective({
        strategy: perspectiveOpts?.strategy,
        invert: true,
        width,
      });

      for (let layer = 0; layer < animation.layers.count; layer++) {
        const image = layers[layer];
        const layerOptions = animation.layers.options?.[layer] ?? {};

        // Offset
        let { offset, distance, stick } = layerOptions;
        offset = offset ?? [0, 0];

        // Distance
        distance = 1 + (layer * distanceMultiplier + (distance ?? 0)) / 100;

        let layerWidth = distance ? image.width * distance : image.width;

        // Calculate the height based on the width
        let layerHeight = (layerWidth * image.height) / image.width;

        // Calculate the x and y positions
        let x = (width - layerWidth) / 2;

        // Calculate x according to the perspective
        // Default is to invert the perspective - because the illusion is when the user faces the screen
        x +=
          (perspectiveOpts?.invert ? -1 : 1) *
          ((perspective - width / 2) *
            (distance - 1) *
            (perspectiveOpts?.exponent ?? 8));

        // Calculate y according to the stick or just center it
        let y: number;
        if (stick == 'center') y = (height - layerHeight) / 2;
        else y = stick == 'top' ? 0 : height - layerHeight;

        // Draw the image - centering it according to its width and height
        p.image(image, x + offset[0], y + offset[1], layerWidth, layerHeight);
      }

      //   p.fill(255, 0, 0, 150);
      //   p.circle(perspective, height / 2, 10);
    };
  },
  {
    p5: p5,
    plugins: {
      body: BodyRecognitionPlugin,
    },
  },
);
