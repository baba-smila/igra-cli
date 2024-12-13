import { createCanvas as createNodeCanvas } from 'canvas';
import { isServer } from '@sacredjs/common/state';

export type Canvas = HTMLCanvasElement;

function createCanvasElement(width: number, height: number): Canvas {
  if (isServer) return createNodeCanvas(width, height) as any;

  return new OffscreenCanvas(width, height) as any;
}

export function createCanvas(
  width: number,
  height: number,
  willReadFrequently = false,
): {
  canvas: Canvas;
  context: CanvasRenderingContext2D;
} {
  const canvas = createCanvasElement(width, height);
  const context = canvas.getContext('2d', { willReadFrequently });

  return {
    canvas,
    context,
  };
}
