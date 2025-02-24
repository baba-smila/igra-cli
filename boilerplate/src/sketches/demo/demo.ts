import { igra, SketchSettings } from '@core';
import { Grid, GridSettings } from '@core/helpers';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import {
  equations,
  EquationString,
  solveEquations,
} from '@core/art/equations';
import '@core/art/equations';
import { DrawEquations } from '@core/art/equations';
import { d } from '@core/defaults';
import { IgraPluginSettings } from '@core';
import 'defaults';
import { AudioDraw } from 'drawing/AudioDraw';

type Equations = {
  equations: DrawEquations & { hue: EquationString };
};
type Settings = SketchSettings &
  GridSettings &
  IgraPluginSettings<{ audio: AudioAnalysisPlugin }> &
  Equations;

const settings: Settings = {
  // ...d(GridSettings),
  name: 'Demo',
  equations: {
    ...d(DrawEquations),
    hue: 'row*3 + (row*3*volume)',
  },
  grid: {
    cellHeight: 10,
    cols: 1,
    translate: false,
  },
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
