import { DrawingContext } from '@sacredjs/frontend/dContext';
import { EquationsResults, EquationString } from './types';
import { Angle } from '@sacredjs/common/class';
import { RGBA } from '@sacredjs/frontend/color';

// TODO: Solidify draw equations

export type DrawEquations = {
  radius?: EquationString;
  opacity?: EquationString;
  rotate?: EquationString;
  offset?: EquationString;
  translate?: EquationString;
  scale?: EquationString;
  skew?: EquationString;
  base?: Omit<DrawEquations, 'base'>;
};

export const DrawEquations: DrawEquations = {
  opacity: '',
  radius: '',
  offset: '',
  rotate: '',
  scale: '',
  skew: '',
  translate: '',
  base: {
    opacity: '',
    radius: '',
    offset: '',
    rotate: '',
    scale: '',
    skew: '',
    translate: '',
  },
};

export function drawByEquations(
  { d2 }: DrawingContext,
  eq: EquationsResults<DrawEquations>,
  options?: {
    color?: RGBA;
    offsetAngle?: Angle;
  },
) {
  // Translation
  if (eq.translate) d2.translate(eq.translate.x, eq.translate.y);

  // Scaling
  if (eq.scale) d2.scale(eq.scale.x, eq.scale.y);

  // Skewing
  if (eq.skew) d2.transform(1, eq.skew.x, eq.skew.y, 1, 0, 0);

  // Offset
  if (eq.offset) {
    if (options.offsetAngle) {
      const offset = options.offsetAngle.offset(eq.offset.single);
      d2.translate(offset.x, offset.y);
    } // else p.translate(eq.offset.x, eq.offset.y, eq.offset.z);
  }

  if (eq.opacity && options.color)
    d2.fillStyle = options.color.setOpacity(eq.opacity.single).string;

  // Rotation
  if (eq.rotate) d2.rotate(eq.rotate?.single * (Math.PI / 180));
}
