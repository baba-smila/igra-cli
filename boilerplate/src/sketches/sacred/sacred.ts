import { ColorString } from '@core/color';
import { SacredSettings } from 'sacred/SacredSettings';
import { SketchSettings, IgraPluginSettings } from '@core/types';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { igra } from '@core';
import { createSacred } from 'sacred/createSacred';
import { BodyDrawing } from 'drawing/BodyDrawing';
import { compose } from '@core/art/composition';
import { onKeyUp } from '@core/dom';
import { getSacredType } from 'sacred/registry';
import { Sacred } from 'sacred/Sacred';
import 'defaults';

export type Settings = SketchSettings &
  SacredSettings &
  IgraPluginSettings<{ audio: AudioAnalysisPlugin; body: BodyRecognitionPlugin }>;

const palette: ColorString[] = ['#f20686', '#FBFF0A', '#02e1bc', '#efefef'];

export const settings: Settings = {
  name: 'Sacred',
  sacred: {
    type: 'FruitOfLife',
    drawBody: {
      timing: 'before',
      style: 'splitOfTheSea',
    },
    composition: {
      timing: 'before',
      operation: 'overlay',
    },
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
  audio: {
    source: 'microphone',
    file: 'time.mp3',
  },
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
  pMapping: {},
};

igra(
  settings,
  async ({ context, width, height, audio, body, change }) => {
    let sacreds: Sacred[] = [];
    let bodyDrawing: BodyDrawing;

    if (settings.sacred.drawBody) {
      if (change.affected('body'))
        bodyDrawing = new BodyDrawing(context, body, settings.sacred.drawBody);
    }

    if (change.affected('sacred', 'audio', 'body')) {
      sacreds = createSacred(
        getSacredType(settings.sacred.type),
        width,
        height,
        sacreds,
        settings,
        audio,
        body,
      );
    }

    return {
      events: ({ width, height, audio, body }) => {
        onKeyUp('c', () => {
          sacreds = createSacred(
            getSacredType(settings.sacred.type),
            width,
            height,
            sacreds,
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
          settings.sacred.composition,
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
    bindings: {
      sacred: { expanded: true, inherit: true },
    },
    pane: {
      subPanes: {
        sacred: {
          include: ['sacred.equations'],
        },
      },
    },
  },
);
