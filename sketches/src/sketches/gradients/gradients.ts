import { sketch } from '@core';
import '@core/art/equations';
import { Grid } from '@core/art/grid';
import { ColorString } from '@core/art/style';
import { objectFromKeys } from '@core/object';
import { mapRange } from '@tweakpane/core';
import { Gradient } from '@core/art/gradient';
import { WaveEffect } from '@core/art/effects/WaveEffect';

const gradients: Record<string, Record<number, ColorString>> = {
  a: {
    0: '#a79889',
    0.1: '#dfd5cb',
    0.2: '#77b8f3',
    0.5: '#464a25',
    0.8: '#77b8f3',
    0.9: '#dfd5cb',
    1: '#a79889',
  },
  b: {
    0: '#62AB8C',
    0.2: '#6ad1a6',
    0.5: '#459696',
    0.8: '#164444',
    1: '#008190',
  },
  c: {
    0: '#459696',
    1: '#459696',
  },
};

sketch(
  {
    name: 'Gradients',
    rows: 1,
    cols: 25,
    angle: 16,
    scale: 1.7,
    speed: 1,
    gradients,
    gradient: 'b',
    power: 1.01,
    mirror: false,
    invert: false,
    alternateCols: 2,
    general: {
      animation: {
        animate: false,
        loop: true,
        totalFrames: 100,
      },
      dimensions: {
        width: 1200,
        height: 1842,
        orientation: 'portrait',
      },
    },
  },
  ({ d2, settings, totalFrames }) => {
    const grid = new Grid(d2, settings);
    const gradient = new Gradient(d2, gradients[settings.gradient]);
    const midFrame = totalFrames / 2;
    const { power, mirror, invert, alternateCols } = settings;

    return ({ d2, width, height, settings, frame }) => {
      d2.clearRect(0, 0, width, height);
      let timeFactor = 1 + (frame / totalFrames) * 5;

      // Reverse the animation when half way
      if (frame > midFrame)
        timeFactor = 1 + ((totalFrames - frame) / totalFrames) * 5;

      // Rotate from the center according to the angle and scale to compensate for corners
      d2.save();
      d2.translate(width / 2, height / 2);
      d2.scale(settings.scale, settings.scale);
      d2.rotateByDeg(settings.angle);
      d2.translate(-width / 2, -height / 2);

      grid.draw(({ cellWidth, cellHeight, col, row, cols, rows }) => {
        if (!!alternateCols && col % alternateCols == 0) return;

        // Shrink the gradient towards the center
        const diff = Math.abs(col / cols - 0.5) * power;
        d2.save();
        if (row + 1 > rows / 2) {
          d2.scale(1, -1);
          d2.translate(0, -cellHeight);
        }

        let grad = gradient.clone();

        if (mirror) grad = grad.mirror();
        if (invert) grad = grad.invert();

        d2.fillStyle = grad
          .mapOffsets((offset) =>
            Math.min(1, offset * mapRange(diff, 0, 1, 0.5, 2)),
          )
          .canvasGradient({ height: cellHeight });
        d2.fillRect(0, 0, cellWidth, cellHeight);
        d2.restore();
      });
      d2.restore();
    };
  },
  {
    effects: {
      wave: WaveEffect,
    },
    bindings: {
      gradient: {
        options: objectFromKeys(gradients),
      },
    },
  },
);
