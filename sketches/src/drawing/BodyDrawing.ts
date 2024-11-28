import { DrawingContext } from '@sacredjs/frontend/context';
import { BodyRecognition } from '@sacredjs/body-recognition';
import { mergeDefaults } from '@sacredjs/common/merge';

export type BodyDrawingOptions = {
  enabled?: boolean;
  timing?: 'before' | 'after';
  style?: keyof BodyDrawing;
};

export class BodyDrawing {
  constructor(
    context: DrawingContext,
    bodyRecognition: BodyRecognition,
    options: BodyDrawingOptions,
  ) {
    this.context = context;
    this.bodyRecognition = bodyRecognition;
    this.options = mergeDefaults(options, { enabled: true });
  }

  private context: DrawingContext;
  private bodyRecognition: BodyRecognition;
  private options: BodyDrawingOptions;

  private flip(
    x: number,
    y: number,
    width: number,
    height: number,
    flip: 'h' | 'v' | 'hv' = null,
  ) {
    const { d2: actual } = this.context;

    if (flip) {
      actual.save();
      actual.translate(
        flip.includes('h') ? width : 0,
        flip.includes('v') ? height : 0,
      );
      actual.scale(flip.includes('h') ? -1 : 1, flip.includes('v') ? -1 : 1);
    }
    this.bodyRecognition?.segmentation?.canvas &&
      actual.drawImage(
        this.bodyRecognition.segmentation.canvas as any,
        x,
        y,
        width,
        height,
      );
    if (flip) {
      actual.restore();
    }
  }

  splitOfTheSea(x: number, y: number, width: number, height: number) {
    const { d2: context } = this.context;

    context.save();
    context.translate(x, y);

    this.flip(0, height / 2, width, height);
    this.flip(0, height / 2, width, height, 'hv');

    context.restore();
  }

  draw(
    x: number,
    y: number,
    width: number,
    height: number,
    timing: 'before' | 'after',
  ) {
    if (!this.options.enabled) return;
    if (timing && timing !== this.options.timing) return;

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
