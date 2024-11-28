import { sketch, SketchSettings } from '@sacredjs/frontend/sketch';
import { Grid, GridSettings } from '@sacredjs/frontend/helpers/Grid';
import { AudioMap, AudioMapping } from '@sacredjs/audio-analysis/mapping';
import { AudioAnalysisPlugin } from '@sacredjs/audio-analysis';
import {
  equations,
  EquationString,
  solveEquations,
} from '@sacredjs/frontend/equations';
import '@sacredjs/frontend/equations';
import {
  drawByEquations,
  DrawEquations,
} from '@sacredjs/frontend/equations/drawEquations';
import d from '@sacredjs/common/default';
import { PluginSettings } from '@sacredjs/frontend/sketch/plugins';

type Equations = {
  equations: DrawEquations & { hue: EquationString };
};
type Settings = SketchSettings &
  GridSettings &
  PluginSettings<{ audio: AudioAnalysisPlugin }> &
  Equations;

const settings: Settings = {
  name: 'Demo',
  equations: {
    ...d(DrawEquations),
    hue: 'row*3 + (row*3*volume)',
  },
  grid: {
    cellWidth: 10,
    cellHeight: 10,
    translate: false,
  },
  audio: {
    enabled: true,
    source: 'microphone',
    file: '4.flac',
  },
  canvas: {
    animate: true,
    fps: 30,
    context: '2d',
  },
};

let grid: Grid;
let audioMap: AudioMap;
let eq = equations(settings.equations);

sketch(
  settings,
  {
    init: async ({ context, audio }) => {
      eq = equations(settings.equations);
      grid = new Grid(context, settings.grid);
      audioMap = AudioMapping.map(audio, grid.props.rows, {
        strategy: 'normal',
        mode: 'waveform',
      });

      console.log(grid);
    },
    render: ({ context, audio }) => {
      const { d2 } = context;

      grid.draw((props) => {
        const { x, y, cell, cellWidth, cellHeight, col, row } = props;
        const volume = audioMap.volume(audio, row);
        const results = solveEquations(eq, {
          ...props,
          volume,
        });

        drawByEquations(context, results);

        // console.log(results.hue.number);
        d2.fillStyle = `hsl(${results.hue.number}, 100%, 50%)`;
        d2.fillRect(x, y, cellWidth, cellHeight);
      });
    },
  },
  { audio: AudioAnalysisPlugin },
  {
    // expanded: true,
    subPanes: {
      equations: {
        // expanded: true,
        include: ['equations'],
      },
    },
  },
);
