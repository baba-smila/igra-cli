// import { Grid } from '@sacredjs/frontend/class';
// import { BodyRecognition } from '@sacredjs/body-recognition';
// import { BodyDrawing } from './body';

// export function bodyGrid(
//   context: OffscreenCanvasRenderingContext2D,
//   x: number,
//   y: number,
//   width: number,
//   height: number,
//   cols: number,
//   rows: number,
//   bodyRecognition: BodyRecognition,
//   delusion: boolean = true,
// ) {
//   const grid = new Grid(width, height, cols, rows);

//   p.push();
//   p.translate(x, y);

//   grid.draw((x, y) => {
//     if (!delusion)
//       context.drawImage(
//         bodyRecognition.segmentation.image,
//         x,
//         y,
//         grid.cellWidth,
//         grid.cellHeight,
//       );
//     else
//       bodySplitOfTheSea(
//         context,
//         x,
//         y,
//         grid.cellWidth,
//         grid.cellHeight,
//         bodyRecognition,
//       );
//   });

//   p.pop();
// }
