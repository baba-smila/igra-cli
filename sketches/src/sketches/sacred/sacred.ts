import { ColorString } from '@sacredjs/frontend/color';
import { runSacred } from 'sacred/runSacred';
import { SacredSettings } from 'sacred/SacredSettings';
import { SketchSettings } from '@sacredjs/frontend/sketch';

export type Settings = SketchSettings & SacredSettings;

const palette: ColorString[] = ['#f20686', '#FBFF0A', '#02e1bc', '#efefef'];

export const Settings: Settings = {
  name: 'Lamp',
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
          indexedOpacity: { enabled: false },
        },
      },
    ],
    petalOptions: [
      // {
      //   radius: 40,
      //   circles: 29,
      //   nodes: 40,
      //   shape: Shape.Triangle,
      //   offsetCalculation: 'radius',
      //   angle: 30,
      //   style: {
      //     opacity: 0.25,
      //     color: 'White',
      //     opacityBy: 'circle',
      //     indexBasedOpacity: 'reverse',
      //   },
      //   effects: {
      //     offset: 'Spread',
      //     audio: {
      //       mode: 'frequency',
      //       strategy: 'shuffle',
      //     },
      //   },
      // },
      {
        radius: 35,
        circles: 10,
        nodes: 30,
        shape: 'pentagon',
        style: {
          opacity: 1,
          colors: palette,
          // text: { color: 'White', size: 20 },
          indexedColor: { enabled: true, group: 'node' },
          indexedOpacity: { enabled: true, reverse: true, group: 'circle' },
        },
        effects: {
          offset: 'Spread',
          audio: {
            strategy: 'group',
            groupProperty: 'circle',
          },
        },
      },
    ],
  },
  body: {
    enabled: false,
    // useServer: true,
    backend: 'webgl',
    segmentation: {
      enabled: true,
      render: true,
      mask: true,
      style: {
        foreground: 'rgba(255, 255, 255, 0)',
        background: 'rgba(0, 0, 0, 170)',
      },
    },
  },
  audio: {},
  mapping: {},
};

runSacred(Settings);
