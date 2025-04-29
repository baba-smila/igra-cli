// import { sketch } from '@igrajs/core';
// import '@igrajs/core/art/equations';
// import { Canvg } from 'canvg';
// import { SVGSettings } from './svg.settings';
// import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
// import parseSVGPath from 'parse-svg-path';
// import serializeSVGPath from 'serialize-svg-path';
// import { Angle } from '@igrajs/core/math';

// const settings: SVGSettings = {
//   name: 'Vector',

//   svg: {
//     scale: 0.7,
//   },
// };

// // SVG Path element explained
// // Capital letters represent absolute coordinates
// // Lowercase letters represent relative coordinates
// // M/m - Move to (x y)
// // L/l - Line to (x y)
// // H/h - Horizontal line to (x)
// // V/v - Vertical line to (y)
// // C/c - Cubic Bezier curve (x1 y1, x2 y2, x y)
// // S/s - Smooth Cubic Bezier curve (x2 y2, x y) - string C's together
// // Q/q - Quadratic Bezier curve (x1 y1, x y)
// // T/t - Smooth Quadratic Bezier curve (x y) - string Q's together
// // A/a - Elliptical Arc (rx ry x-axis-rotation large-arc-flag sweep-flag x y)
// // Z/z - Close path

// function jitter() {
//   return 1 * Math.random();
//   // return 0.2 * (Math.random() - 0.5);
// }

// function jitterPath(commands: any[][]) {
//   for (const command of commands) {
//     const isA = command[0].toLowerCase() == 'a';
//     for (let i = 1; i < command.length; i++) {
//       try {
//         if (isA && i.in(3, 4, 5)) continue; // Skip flags of A command
//         command[i] = (parseFloat(command[i]) + jitter()).toFixed(2);
//       } catch (e) {
//         console.log(e);
//       }
//     }
//   }
// }

// function imageDimensions(settings: SVGSettings, image: OffscreenCanvas) {
//   const { svg } = settings;

//   return {
//     width: svg.width
//       ? svg.width
//       : svg.scale
//         ? image.width * svg.scale
//         : image.width,
//     height: svg.height
//       ? svg.height
//       : svg.scale
//         ? image.height * svg.scale
//         : image.height,
//   };
// }

// sketch(
//   settings,
//   async ({ audio, width, height }) => {
//     const { svg } = settings;

//     const image = new OffscreenCanvas(width, height);
//     const imageContext = image.getContext('2d');
//     const canvg = await Canvg.from(imageContext, 'assets/vector.svg', {
//       ignoreMouse: true,
//       ignoreAnimation: true,
//       ignoreDimensions: true,
//     });
//     const pathAttribute = canvg.document.documentElement.children
//       .find((e) => e.type == 'path')
//       .getAttribute('d');
//     const parse = parseSVGPath(pathAttribute.getValue());

//     // canvg.start();

//     return ({ d2, width, height, audio }) => {
//       d2.clearRect(0, 0, width, height);
//       d2.save();

//       const dimensions = imageDimensions(settings, image);
//       const x = svg.x || (width - dimensions.width) / 2; // Defined or centered
//       const y = svg.y || (height - dimensions.height) / 2; // Defined or centered

//       //#region Effects
//       // Translate to the center of the image according to the dimensions and the x and y values
//       let backX = 0,
//         backY = 0;
//       d2.translate(
//         (backX = x + dimensions.width / 2),
//         (backY = y + dimensions.height / 2),
//       );

//       // Rotate according to music
//       d2.rotate(
//         Angle.degToRad(audio.metrics.lowNmid * 90 + audio.metrics.midNhi * -90),
//       );

//       // Skew according to music
//       d2.transform(1, audio.metrics.midNhi, audio.metrics.lowNmid, 1, 0, 0);

//       // Translate back to the top left corner of the image
//       d2.translate(-backX, -backY);
//       //#endregion

//       // Render and draw svg
//       canvg.render();
//       d2.drawImage(image, x, y, dimensions.width, dimensions.height);

//       // Restore context
//       d2.restore();

//       // Manipulate path
//       jitterPath(parse);
//       const newPath = serializeSVGPath(parse);

//       // Set new path
//       canvg.document.documentElement.children
//         .find((e) => e.type == 'path')
//         .getAttribute('d')
//         .setValue(newPath);
//     };
//   },
//   {
//     plugins: {
//       audio: AudioAnalysisPlugin,
//     },
//     bindings: {
//       svg: {
//         scale: {
//           step: 0.01,
//           max: 1,
//         },
//       },
//     },
//   },
// );
