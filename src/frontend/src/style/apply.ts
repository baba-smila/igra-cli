import p5 from 'p5';
import { Style, TextStyle, StrokeStyle } from './types';
import { getStyleColor } from './utils';
import { RGBA } from '@sacredjs/frontend/color';
import { Index } from '@sacredjs/common/types';

export function applyStyle<TGroups extends string>(
  p: p5,
  style: Style<TGroups>,
  index?: Index<TGroups>,
) {
  p.noFill();
  p.noStroke();

  if (!style || !style.enabled) return;

  let strokeColor: RGBA;
  if (style.stroke) strokeColor = applyStrokeStyle(p, style.stroke, index);

  const color = getStyleColor(style, index);

  if (!strokeColor && !color) return null;

  if (color) color.fill(p);

  return {
    color,
    strokeColor,
  };
}

export function applyTextStyle<TGroups extends string>(
  p: p5,
  style: TextStyle,
  index?: Index<TGroups>,
) {
  if (!style || !style.enabled) return null;

  const { font, size, weight, halign, valign } = style;
  const color = getStyleColor(style, index, true);

  if (!color) return null;

  if (font) p.textFont(font);
  if (size) p.textSize(size);
  if (weight) p.textStyle(weight);
  if (valign || halign) p.textAlign(halign || 'left', valign || 'top');
  if (color && color) color.fill(p);

  return color;
}

export function applyStrokeStyle<TGroups extends string>(
  p: p5,
  style: StrokeStyle,
  index?: Index<TGroups>,
) {
  if (!style || !style.enabled) {
    p.noStroke();
    return null;
  }

  const color = getStyleColor(style, index);
  const { weight, cap } = style;

  if (!color || !weight) {
    p.noStroke();
    return null;
  }

  p.strokeWeight(weight);

  if (cap) p.strokeCap(cap);
  else p.strokeCap(p.SQUARE);

  color.stroke(p);

  return color;
}
