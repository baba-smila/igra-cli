import { ColorString } from '@core/art/style/color';
import { SacredSettings } from 'sacred/SacredSettings';
import {
  AudioAnalysisPlugin,
  AudioMappingStrategy,
} from '@igrajs/audio-analysis';
import { BodyRecognitionPlugin } from '@igrajs/body-recognition';
import { sketch } from '@core';
import { BodyDrawing } from '../../drawing/BodyDrawing';
import { compose } from '@core/art/composition';
import { getSacredType, SacredTypes } from '../../sacred/registry';
import { AudioResource, VideoResource } from '@core/resources';
import { objectFromStrings } from '@core/object';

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

      compose(
        context,
        settings.composition,
        () => bodyDrawing?.draw(0, 0, width, height),
        () => {
          d2.translate(width / 2, height / 2);
          sacred.draw(context);
        },
      );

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
        inherit: true,
        type: {
          options: SacredTypes.toObject(),
        },
        group: {
          options: objectFromStrings('circle', 'node'),
        },
        'effects.audio': {
          options: AudioMappingStrategy.toObject(),
        },
      },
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
