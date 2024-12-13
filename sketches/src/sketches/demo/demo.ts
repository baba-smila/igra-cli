import { igra, SketchSettings } from '@sacredjs/frontend/sketch';
import { Grid, GridSettings } from '@sacredjs/frontend/helpers/Grid';
import { AudioAnalysisPlugin, AudioDraw } from '@sacredjs/audio-analysis';
import {
  equations,
  EquationString,
  solveEquations,
} from '@sacredjs/frontend/equations';
import '@sacredjs/frontend/equations';
import { DrawEquations } from '@sacredjs/frontend/equations/drawEquations';
import d from '@sacredjs/common/defaults';
import { PluginSettings } from '@sacredjs/frontend/sketch/plugins';
import { bindings } from 'config/bindings';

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
        const volume = audioMap.vol(audio, row);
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
    bindings,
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
