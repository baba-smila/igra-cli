import { igra, SketchSettings } from '@igrajs/core';
import { Grid, GridSettings } from '@igrajs/core/helpers';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import {
  equations,
  EquationString,
  solveEquations,
} from '@igrajs/core/equations';
import '@igrajs/core/equations';
import { DrawEquations } from '@igrajs/core/equations';
import { d } from '@igrajs/base/defaults';
import { PluginSettings } from '@igrajs/core';
import 'defaults';
import { AudioDraw } from 'drawing/AudioDraw';

type Equations = {
  equations: DrawEquations & { hue: EquationString };
};
type Settings = SketchSettings &
  GridSettings &
  PluginSettings<{ audio: AudioAnalysisPlugin }> &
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
  ({ dContext, audio }) => {
    let grid = new Grid(dContext, settings.grid);
    let audioMap = audio.map(grid.props.rows);
    let eq = equations(settings.equations);

    return ({ dContext, width, height, d2 }) => {
      grid.draw((props) => {
        const { x, y, cellWidth, cellHeight, row } = props;
        const volume = audioMap.volume(row);
        const results = solveEquations(eq, {
          ...props,
          volume,
        });
        // drawByEquations(dContext, results);
        // console.log(results.hue.number);
        d2.fillStyle = `hsl(${results.hue.first}, 100%, 50%)`;
        d2.fillRect(x, y, cellWidth, cellHeight);
      });

      AudioDraw.spectrum(dContext, audio, width, height);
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
