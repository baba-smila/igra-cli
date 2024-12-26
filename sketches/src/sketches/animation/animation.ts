import { BodyRecognitionPlugin } from '@sacredjs/body-recognition';
import { igra, SketchSettings } from '@sacredjs/frontend/sketch';
import { PluginSettings } from '@sacredjs/frontend/sketch/plugins';

type LayerOptions = {
  offset?: [number, number];
  distance?: number;
  stick?: 'top' | 'bottom';
};

type Settings = SketchSettings &
  PluginSettings<{ body: BodyRecognitionPlugin }> & {
    animation: {
      perspective?: {
        strategy?: 'middle' | 'average'; // Default: 'middle'
        strength?: number; // Default: 3
      };
      layers: {
        distanceMultiplier?: number; // Default: 1
        count: number;
        path: string;
        options?: Record<number, LayerOptions>;
      };
    };
  };

const settings: Settings = {
  name: 'Animation',
  animation: {
    layers: {
      //   distanceExponent: 5,
      count: 4,
      path: 'assets/animation',
      options: {
        0: {
          offset: [0, -320],
        },
        1: {
          offset: [0, 0],
        },
        2: {
          offset: [0, 140],
        },
        3: {
          stick: 'bottom',
          offset: [0, 50],
        },
      },
    },
  },
  body: {
    poseDetection: {
      enable: true,
    },
  },
};

igra(
  settings,
  ({ p, settings: { animation } }) => {
    const layers = Array.from({ length: animation.layers.count }, (_, i) =>
      p.loadImage(`${animation.layers.path}/${i}.png`),
    );
    const { distanceMultiplier = 1 } = animation.layers;
    const { perspective: perspectiveOpts } = animation;

    return ({ p, width, height, body }) => {
      p.clear();

      // Default perspective
      let perspective = width / 2;

      // Get the noses
      const noses = body?.poseDetection?.poses?.map((pose) =>
        pose.keypoints.find((keypoint) => keypoint.name === 'nose'),
      );

      // Calculate the perspective based on the noses
      if (noses?.length) {
        if (perspectiveOpts?.strategy === 'average') {
          // Calculate the average of the x positions
          perspective =
            noses.reduce((acc, nose) => acc + nose.x, 0) / noses.length;
        } else {
          // Middle nose x position / or first nose
          perspective = noses[Math.floor(noses.length / 2)].x;
        }
      }

      // Normalize the perspective
      perspective = (perspective / body.poseDetection.width) * width;

      // Camera is facing the user - flip the perspective
      perspective = width - perspective;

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
        x +=
          (perspective - width / 2) *
          (distance - 1) *
          (perspectiveOpts?.strength ?? 8);

        // Calculate y according to the stick or just center it
        let y: number;
        if (!stick) y = (height - layerHeight) / 2;
        else y = stick === 'top' ? 0 : height - layerHeight;

        // Draw the image - centering it according to its width and height
        p.image(image, x + offset[0], y + offset[1], layerWidth, layerHeight);
      }

      //   p.fill(255, 0, 0, 150);
      //   p.circle(perspective, height / 2, 10);
    };
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
    },
  },
);
