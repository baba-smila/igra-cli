import { Dimensions } from '@sacredjs/common/types';
import { createCanvas as createNodeCanvas } from 'canvas';
import { isServer } from '@sacredjs/common/state';

export type Canvas = HTMLCanvasElement;

function createCanvasElement(dimensions: Dimensions): Canvas {
  if (isServer)
    return createNodeCanvas(dimensions.width, dimensions.height) as any;

  return new OffscreenCanvas(dimensions.width, dimensions.height) as any;
}

export function createCanvas(
  dimensions: Dimensions,
  willReadFrequently = false,
): {
  canvas: Canvas;
  context: CanvasRenderingContext2D;
} {
  const canvas = createCanvasElement(dimensions);
  const context = canvas.getContext('2d', { willReadFrequently });

  return {
    canvas,
    context,
  };
}
