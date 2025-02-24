import { igra, SketchSettings } from '@core';
import { Grid, GridOptions } from '@core/art/grid';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import { equations, EquationString, solveEquations } from '@core/art/equations';
import '@core/art/equations';
import { DrawEquations } from '@core/art/equations';
import { d } from '@core/defaults';
import '@/config';
import { AudioDraw } from '../../drawing/AudioDraw';

type Settings = SketchSettings<{ audio: AudioAnalysisPlugin }> & {
  grid: GridOptions;
  equations: DrawEquations & { hue: EquationString };
};

const settings: Settings = {
  name: 'Demo',
  grid: d(GridOptions, {
    cellHeight: 10,
    cols: 1,
    translate: false,
  }),
  equations: d(DrawEquations, {
    hue: 'row*3 + (row*3*volume)',
  }),
  audio: {
    enable: true,
    source: 'microphone',
    file: '4.flac',
  },
};

igra(
  settings,
  ({ context, audio }) => {
    let grid = new Grid(context, settings.grid);
    let audioMap = audio.map(grid.props.rows);
    let eq = equations(settings.equations);

    return ({ context, width, height, d2 }) => {
      grid.draw((props) => {
        const { x, y, cellWidth, cellHeight, row } = props;
        const volume = audioMap.volume(row);
        const results = solveEquations(eq, {
          ...props,
          volume,
        });
        // drawByEquations(context, results);
        // console.log(results.hue.number);
        d2.fillStyle = `hsl(${results.hue.first}, 100%, 50%)`;
        d2.fillRect(x, y, cellWidth, cellHeight);
      });

      AudioDraw.spectrum(context, audio, width, height);
    };
  },
  {
    plugins: { audio: AudioAnalysisPlugin },
    pane: {
      // expanded: true,
      subPanes: {
        equations: {
          // expanded: true,
          include: ['equations'],
        },
      },
    },
  },
);
