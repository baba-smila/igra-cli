import { sketch } from '@igrajs/core';
import { ImageResource } from '@igrajs/core/resources/image';
import { mapRange } from '@tweakpane/core';

sketch(
  {
    name: 'gradmove',
    background: '#67877a',
    resources: {
      waves: {
        url: 'assets/gradmove/waves.png',
      },
      lines: {
        url: 'assets/gradmove/lines.png',
      },
    },
    general: {
      animation: {
        duration: 10,
      },
      dimensions: {
        width: 1280,
        height: 1920,
        orientation: 'portrait',
      },
    },
  },
  ({ resources: { lines, waves }, width, height }) => {
    return ({ d2, frame, totalFrames }) => {
      const range = [0, width + waves.width];
      const move = mapRange(frame, 0, totalFrames, range[0], range[1]);

      d2.drawImage(waves.element, width - move, 0, width, height);
      d2.drawImage(lines.element, 0, 0, width, height);
    };
  },
  {
    resources: {
      waves: ImageResource,
      lines: ImageResource,
    },
  },
);
