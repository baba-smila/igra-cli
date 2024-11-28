import { DrawingContext } from '@sacredjs/frontend/context';
import { EquationsResults, EquationString } from './types';
import { Angle } from '@sacredjs/common/class';
import { RGBA } from '@sacredjs/frontend/color';
import { getType } from 'tst-reflect';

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

console.dir(getType<DrawEquations>().getProperties());

export function drawByEquations(
  { p, d2 }: DrawingContext,
  eq: EquationsResults<DrawEquations>,
  options?: {
    color?: RGBA;
    offsetAngle?: Angle;
  },
) {
  // Translation
  if (eq.translate) p.translate(eq.translate.x, eq.translate.y, eq.translate.z);

  // Scaling
  if (eq.scale) p.scale(eq.scale.x, eq.scale.y, eq.scale.z);

  // Skewing
  if (eq.skew) d2.transform(1, eq.skew.x, eq.skew.y, 1, 0, 0);

  // Offset
  if (eq.offset) {
    if (options.offsetAngle) {
      const offset = options.offsetAngle.offset(eq.offset.number);
      p.translate(offset.x, offset.y);
    } else p.translate(eq.offset.x, eq.offset.y, eq.offset.z);
  }

  if (eq.opacity && options.color)
    options.color.setOpacity(eq.opacity.number).fill(p);

  // Rotation
  if (eq.rotate) p.rotate(eq.rotate?.number);
}
