import { DrawingContext } from '@sacredjs/frontend/dContext';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { defaults } from '@sacredjs/common/defaults';

export type BodyDrawingOptions = {
  enable?: boolean;
  timing?: 'before' | 'after';
  style?: keyof BodyDrawing;
};

export class BodyDrawing {
  constructor(
    dContext: DrawingContext,
    bodyRecognition: BodyRecognition,
    options: BodyDrawingOptions,
  ) {
    this.dContext = dContext;
    this.bodyRecognition = bodyRecognition;
    this.options = defaults(options, { enable: true });
  }

  private dContext: DrawingContext;
  private bodyRecognition: BodyRecognition;
  private options: BodyDrawingOptions;

  private flip(
    x: number,
    y: number,
    width: number,
    height: number,
    flip: 'h' | 'v' | 'hv' = null,
  ) {
    const { d2 } = this.dContext;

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
    if (flip) {
      d2.restore();
    }
  }

  splitOfTheSea(x: number, y: number, width: number, height: number) {
    const { d2 } = this.dContext;

    d2.save();
    d2.translate(x, y);

    this.flip(0, height / 2, width, height);
    this.flip(0, height / 2, width, height, 'hv');

    d2.restore();
  }

  draw(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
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
