import { sketch } from '@igrajs/core';
import '@igrajs/core/art/equations';
import { Grid } from '@igrajs/core/art/grid';
import { ColorString } from '@igrajs/core/art/style';
import { objectFromKeys } from '@igrajs/core/object';
import { mapRange } from '@tweakpane/core';
import { Gradient } from '@igrajs/core/art/style/color';
import { WaveEffect } from '@igrajs/core/art/effects/WaveEffect';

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
  d: {
    0: '#008190',
    1: '#008190',
  },
};

sketch(
  {
    name: 'Gradients',
    background: null,
    rows: 1,
    cols: 50,
    angle: 0,
    scale: 0.9,
    speed: 1,
    gradients,
    gradient: 'c',
    power: 1.01,
    mirror: false,
    invert: false,
    renderEveryNCol: 3,
    effects: {
      wave: {
        enable: true,
        amplitude: 41.7,
        frequency: 0.8,
      },
    },
    general: {
      animation: {
        animate: false,
        loop: true,
        totalFrames: 100,
      },
      dimensions: {
        width: 1200,
        height: 1842,
        pixelRatio: 3,
        orientation: 'portrait',
      },
    },
  },
  ({ d2, settings, totalFrames }) => {
    const grid = new Grid(d2, settings);
    const gradient = new Gradient(d2, gradients[settings.gradient]);

    return ({ d2, width, height, settings, frame }) => {
      const midFrame = totalFrames / 2;
      const { power, mirror, invert, renderEveryNCol } = settings;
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
        // Render every N column
        if (col % renderEveryNCol !== 0) return;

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
