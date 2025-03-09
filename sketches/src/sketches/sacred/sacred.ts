import { ColorString } from '@core/art/style/color';
import { SacredSettings } from 'sacred/SacredSettings';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { sketch } from '@core';
import { createSacred } from '../../sacred/createSacred';
import { BodyDrawing } from '../../drawing/BodyDrawing';
import { compose } from '@core/art/composition';
import { onKeyUp } from '@core/dom';
import { getSacredType } from '../../sacred/registry';
import { Sacred } from '../../sacred/Sacred';
import '@/config';
import { AudioResource, VideoResource } from '@core/resources';

const palette: ColorString[] = ['#f20686', '#FBFF0A', '#02e1bc', '#efefef'];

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
    amount: 1,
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
      source: 'file',
      file: ASSETS.audio['time.mp3'],
    },
  },
  plugins: {
    body: {
      enable: false,
      // useServer: true,
      backend: 'webgl',
      segmentation: {
        enable: true,
        render: true,
        mask: true,
        style: {
          foreground: 'rgba(255, 255, 255, 0)',
          background: 'rgba(0, 0, 0, 170)',
        },
      },
    },
  },
  projection: {},
};

sketch(
  settings,
  async ({ context, width, height, audio, body }) => {
    let bodyDrawing = new BodyDrawing(context, body, settings?.drawBody);
    let sacreds: Sacred[] = createSacred(
      getSacredType(settings.sacred.type),
      width,
      height,
      settings,
      audio,
      body,
    );

    return {
      events: ({ width, height, audio, body }) => {
        onKeyUp('c', () => {
          sacreds = createSacred(
            getSacredType(settings.sacred.type),
            width,
            height,
            settings,
            audio,
            body,
          );
        });
      },
      render: async ({ width, height, context }) => {
        const { d2 } = context;
        d2.clearRect(0, 0, width, height);

        d2.save();

        compose(
          context,
          settings.composition,
          () => bodyDrawing?.draw(0, 0, width, height),
          () =>
            sacreds.forEach((flower) => {
              d2.translate(width / 2, height / 2);
              flower.draw(context);
            }),
        );

        d2.restore();

        // mouth.draw(width / 2, height / 2);
      },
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
      sacred: { expanded: true, inherit: true },
    },
    breaking: [
      'sacred.type',
      'sacred.petalOptions*.circles',
      'sacred.petalOptions*.nodes',
      'sacred.petalOptions*.radius',
    ],
    pane: {
      subPanes: {
        sacred: {
          include: ['sacred.equations'],
        },
      },
    },
  },
);
