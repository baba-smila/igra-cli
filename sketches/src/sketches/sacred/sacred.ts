import { ColorString } from '@igrajs/core/art/style/color';
import { SacredSettings } from 'sacred/SacredSettings';
import {
  AudioAnalysisPlugin,
  AudioMappingStrategy,
} from '@igrajs/audio';
import { BodyRecognitionPlugin } from '@igrajs/body';
import { sketch } from '@igrajs/core';
import { BodyDrawing } from '../../drawing/BodyDrawing';
import { getSacredType, SacredTypes } from '../../sacred/registry';
import { AudioResource, VideoResource } from '@igrajs/core/resources';
import { toObject } from '@igrajs/core/array';

// const palette: ColorString[] = ['#f20686', '#FBFF0A', '#02e1bc', '#efefef'];
// const pallete: ColorString[] = [
//   '#ff0000',
//   '#ff7f00',
//   '#ffff00',
//   '#00ff00',
//   '#0000ff',
//   '#4b0082',
//   '#8b00ff',
// ];
// // Create a beautiful egyptian colors pallette
// const palette: ColorString[] = [
//   '#d32e2e',
//   '#f57c00',
//   '#fbc02d',
//   '#388e3c',
//   '#1976d2',
//   '#7b1fa2',
//   '#c2185b',
// ];
//Then one, fully arabic
const palette: ColorString[] = [
  // '#7f0000',
  // '#bf360c',
  // '#f57c00',
  // '#ffb300',
  // '#388e3c',
  // '#1976d2',
  '#4a148c',
];

export const settings: SacredSettings = {
  name: 'Sacred',
  drawBody: {
    enable: false,
    style: 'splitOfTheSea',
  },
  composition: {
    timing: 'before',
    operation: 'overlay',
  },
  sacred: {
    type: 'FruitOfLife',
    effects: {
      offset: true,
      rotate: true,
    },
    lineOptions: [
      {
        strategy: 'node',
        alternate: false,
        bothWays: true,
        vertex: 'normal',
        zero: false,
        style: {
          opacity: 0.2,
          color: '#02e1bc',
          weight: 3,
          indexedOpacity: { enable: false },
        },
      },
    ],
    petalOptions: [
      {
        radius: 35,
        circles: 32,
        nodes: 40,
        shape: 'pentagon',
        style: {
          opacity: 0.7,
          colors: palette,
          // text: { color: 'White', size: 20 },
          indexedColor: { enable: true, group: 'node' },
          indexedOpacity: { enable: true, reverse: true, group: 'circle' },
        },
        effects: {
          offset: 'Spread',
          audio: {
            strategy: 'group',
            groupProperty: 'circle',
          },
        },
      },
      // {
      //   radius: 40,
      //   circles: 32,
      //   nodes: 40,
      //   shape: 'triangle',
      //   angle: 30,
      //   style: {
      //     opacity: 0.25,
      //     color: 'White',
      //     indexedOpacity: { enable: true, reverse: true, group: 'circle' },
      //   },
      //   effects: {
      //     offset: 'Spread',
      //     audio: {
      //       mode: 'frequency',
      //       strategy: 'shuffle',
      //     },
      //   },
      // },
    ],
  },
  resources: {
    audio: {
      enable: true,
      source: 'microphone',
      // url: ASSETS.audio['time.mp3'],
    },
  },
  plugins: {
    body: {
      enable: false,
      segmentation: {
        enable: false,
        render: false,
        mask: false,
        style: {
          foreground: 'rgba(255, 255, 255, 0)',
          background: 'rgba(0, 0, 0, 170)',
        },
      },
    },
  },
};

sketch(
  settings,
  async ({ context, width, height, audio, body }) => {
    let bodyDrawing = new BodyDrawing(context, body, settings?.drawBody);

    const ctor = getSacredType(settings.sacred.type);
    const sacred = new ctor('center');

    sacred.init(settings.sacred, audio, body);

    return ({ width, height, context }) => {
      const { d2 } = context;
      d2.clearRect(0, 0, width, height);

      d2.save();

      d2.translate(width / 2, height / 2);
      sacred.draw(context);

      // compose(
      //   context,
      //   settings.composition,
      //   () => bodyDrawing?.draw(0, 0, width, height),
      //   () => {
      //     d2.translate(width / 2, height / 2);
      //     sacred.draw(context);
      //   },
      // );

      d2.restore();
    };
  },
  {
    plugins: {
      body: BodyRecognitionPlugin,
      audio: AudioAnalysisPlugin,
    },
    resources: {
      audio: AudioResource,
      video: VideoResource,
    },
    bindings: {
      sacred: {
        expanded: true,
        type: {
          options: toObject(SacredTypes),
        },
        group: {
          options: toObject(['circle', 'node']),
        },
        'effects.audio': {
          options: toObject(AudioMappingStrategy),
        },
      },
    },
    breaking: [
      'sacred.type',
      'sacred.petalOptions*.circles',
      'sacred.petalOptions*.nodes',
      'sacred.petalOptions*.radius',
    ],
  },
);
