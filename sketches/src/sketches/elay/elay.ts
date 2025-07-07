import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { sketch } from '@igrajs/core';
import { Grid, GridOptions } from '@igrajs/core/art/grid';
import { drawShape, Shape } from '@igrajs/core/art/shape';
import { ColorParam, RGBA } from '@igrajs/core/art/style';
import { Angle } from '@igrajs/core/math';
import { AudioResource } from '@igrajs/core/resources';
import { SketchSettings } from '@igrajs/core/types';

const settings: SketchSettings<
  { audio: AudioAnalysisPlugin },
  { audio: AudioResource }
> & {
  grid: GridOptions;
  movement: number;
  color: ColorParam | 'byVolume';
  invertColor: boolean;
  shape: Shape;
} = {
  movement: 300,
  shape: 'circle',
  color: 'byVolume',
  invertColor: false,
  animation: {
    duration: 180,
  },
  grid: {
    cols: 30,
    rows: 30,
  } as GridOptions,
  resources: {
    audio: {
      source: 'microphone',
      url: 'assets/audio/time.mp3',
    },
  },
  plugins: {
    audio: {
      binCount: 1024,
      mapping: {
        reverse: true,
      },
      advanced: {
        // contrastIntensity: 1
      },
    },
  },
};
sketch(
  settings,
  ({ audio, context, d2, settings, width, height }) => {
    const grid = new Grid(d2, settings.grid);
    const map = audio.map(grid.props.cells);

    return ({ audio, time }) => {
      d2.save();
      // Rotate from center
      d2.translate(width / 2, height / 2);
      d2.rotate(Angle.degToRad(10 * (audio.metrics.low as number)));
      d2.translate(-width / 2, -height / 2);
      grid.draw(
        ({ cell, index, col, row, rows, x, y, cellWidth, cellHeight }) => {
          const vol = map.volume(cell);

          // Draw circle
          // Color according to volume
          let color =
            settings.color == 'byVolume'
              ? new RGBA(
                  vol * 700,
                  audio.metrics.mid * 700,
                  audio.metrics.low * 700,
                  Math.max(0.4, vol) * 1.4,
                )
              : RGBA.resolve(settings.color).setAlpha(vol);

          if (settings.invertColor) color = color.invert();
          // Move horizontally by vol
          // Random positive or negative value
          // Avoid exiting the canvas
          const cellCenterX = x + cellWidth / 2;
          const cellCenterY = y + cellHeight / 2;
          const shape = time > 60 ? 'rect' : time > 120 ? 'triangle' : 'circle';

          d2.save();
          d2.translate(cellCenterX * col, 0);
          d2.translate(vol * (settings.movement * (vol > 0.5 ? 1 : -1)), 0);

          d2.fillStyle = color.string;
          drawShape(context, settings.shape, (200 * vol * 5) / 1.5);
          // switch (shape) {
          //   case 'rect':
          //     d2.fillStyle = color.string;
          //     d2.fillRect(
          //       cellCenterX - cellWidth / 2,
          //       cellCenterY - cellHeight / 2,
          //       cellWidth * vol,
          //       cellHeight * vol,
          //     );
          //     break;
          //   case 'triangle':
          // d2.beginPath();
          // d2.moveTo(cellCenterX, 100 - (100 * vol) / 2);
          // d2.lineTo(cellCenterX - 100 * vol, cellCenterY + 100 * vol);
          // d2.lineTo(cellCenterX + 100 * vol, cellCenterY + 100 * vol);
          // d2.closePath();
          // d2.fillStyle = color.string;
          // d2.fill();
          //     break;
          //   case 'circle':
          //     d2.beginPath();
          //     d2.arc(
          //       cellCenterX,
          //       cellCenterY,
          //       cellWidth * vol,
          //       0,
          //       Math.PI * 2,
          //       false,
          //     );
          //     d2.fillStyle = color.string;
          //     d2.fill();
          //     break;
          // }

          d2.closePath();
          d2.restore();
        },
      );
      d2.restore();
    };
  },
  {
    breaking: 'grid.*',
    resources: {
      audio: AudioResource,
    },
    plugins: {
      audio: AudioAnalysisPlugin,
    },
  },
);
