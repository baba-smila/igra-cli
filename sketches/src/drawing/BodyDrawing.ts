import { BodyRecognition } from '@igrajs/body-recognition';
import { defaults } from '@igrajs/core/defaults';
import { RenderContext } from '@igrajs/core/types/class/RenderContext';

export type BodyDrawingOptions = {
  enable?: boolean;
  style?: keyof BodyDrawing;
};

export const BodyDrawingOptions: BodyDrawingOptions = {
  enable: true,
  style: 'simple',
};

export class BodyDrawing {
  constructor(
    context: RenderContext,
    bodyRecognition: BodyRecognition,
    options: BodyDrawingOptions,
  ) {
    this.context = context;
    this.bodyRecognition = bodyRecognition;
    this.options = defaults(options, BodyDrawingOptions);
  }

  private context: RenderContext;
  private bodyRecognition: BodyRecognition;
  private options: BodyDrawingOptions;

  private internalDraw(
    x: number,
    y: number,
    width: number,
    height: number,
    flip: 'h' | 'v' | 'hv' = null,
  ) {
    const { d2 } = this.context;

    if (flip) {
      d2.save();
      d2.translate(
        flip.includes('h') ? width : 0,
        flip.includes('v') ? height : 0,
      );
      d2.scale(flip.includes('h') ? -1 : 1, flip.includes('v') ? -1 : 1);
    }

    this.bodyRecognition?.segmentation?.canvas &&
      d2.drawImage(
        this.bodyRecognition.segmentation.canvas as any,
        x,
        y,
        width,
        height,
      );

    if (flip) d2.restore();
  }

  simple(x: number, y: number, width: number, height: number) {
    const { d2 } = this.context;

    d2.save();
    d2.translate(x, y);

    this.internalDraw(0, 0, width, height);

    d2.restore();
  }

  splitOfTheSea(x: number, y: number, width: number, height: number) {
    const { d2 } = this.context;

    d2.save();
    d2.translate(x, y);

    this.internalDraw(0, height / 2, width, height);
    this.internalDraw(0, height / 2, width, height, 'hv');

    d2.restore();
  }

  draw(x: number, y: number, width: number, height: number) {
    if (!this.options.enable) return;

    const func = this[this.options.style] as (
      x: number,
      y: number,
      width: number,
      height: number,
    ) => void;

    if (!func) throw new Error('Invalid body drawing style');

    func.bind(this)(x, y, width, height);
  }
}
