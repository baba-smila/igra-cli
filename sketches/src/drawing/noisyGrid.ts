// import { AudioAnalyser } from '@sacredjs/audio-analysis/analyser';
// import { Grid, Line } from '@sacredjs/frontend/class';
// import { ColorParam, colorMapRange } from '@sacredjs/frontend/color';
// import { math, random } from 'canvas-sketch-util';
// import { DrawingContext } from '@sacredjs/frontend/context';

// export const noisyGridDefaultOptions: NoisyGridOptions = {
//   cols: 100,
//   rows: 100,
//   noise: {
//     freq: -0.003,
//     amp: 0.08,
//   },
//   volumeFactor: 100,
//   frameFactor: 15,
//   line: {
//     color: {
//       start: 'black',
//       end: 'white',
//     },
//     scale: {
//       min: 5,
//       max: 20,
//     },
//   },
// };

// export type NoisyGridOptions = {
//   cols: number;
//   rows: number;
//   line: {
//     color: {
//       start: ColorParam;
//       end: ColorParam;
//     };
//     scale: {
//       min: number;
//       max: number;
//     };
//   };
//   volumeFactor: number;
//   frameFactor: number;
//   noise: {
//     freq: number;
//     amp: number;
//   };
// };

// export function drawNoisyGrid(
//   dContext: DrawingContext,
//   audioAnalyser: AudioAnalyser,
//   width: number,
//   height: number,
//   frame: number,
//   options: NoisyGridOptions,
// ) {
//   const { p } = context;
//   const {
//     cols,
//     rows,
//     volumeFactor,
//     frameFactor,
//     noise,
//     line: {
//       color,
//       scale: { min: scaleMin, max: scaleMax },
//     },
//   } = options;
//   const grid = new Grid(context, width, height, cols, rows);
//   const factoredVolume = audioAnalyser.volume * volumeFactor;

//   grid.draw((x, y) => {
//     const n = random.noise4D(
//       factoredVolume,
//       x,
//       y,
//       frame * frameFactor,
//       noise.freq,
//     );
//     const n2 = random.noise4D(
//       factoredVolume,
//       y,
//       x,
//       frame * frameFactor,
//       noise.freq,
//     );
//     const angle = n * Math.PI * noise.amp;
//     const weight = math.mapRange(n, -1, 1, scaleMin, scaleMax);
//     const w = grid.cellWidth * 0.8;
//     const h = grid.cellHeight * 0.8;
//     const rangedColor = colorMapRange(n2, -1, 1, color.start, color.end);

//     p.push();
//     p.translate(x, y);
//     p.translate(grid.cellWidth * 0.5, grid.cellHeight * 0.5);
//     p.rotate(angle);

//     const line = new Line(
//       w * -0.5,
//       h * -0.5,
//       w * 0.5,
//       h * 0.5,
//       {
//         color: rangedColor,
//         weight,
//       },
//       false,
//     );
//     line.draw(context);

//     p.pop();
//   });
// }
