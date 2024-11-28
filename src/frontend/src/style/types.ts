import { ColorParam } from '@sacredjs/frontend/color';
import { STROKE_CAP, THE_STYLE, HORIZ_ALIGN, VERT_ALIGN } from 'p5';

export type IndexedStyle<TGroups extends string = string> = {
  enabled: boolean;
  reverse?: boolean;
  group?: TGroups;
};

export const IndexedStyle: IndexedStyle = {
  enabled: false,
  reverse: false,
  group: '',
};

export type StyleBase<TGroups extends string = string> = {
  enabled?: boolean; // Default: false
  color?: ColorParam;
  opacity?: number;
  colors?: ColorParam[];
  indexedColor?: IndexedStyle<TGroups>;
  indexedOpacity?: IndexedStyle<TGroups>;
};

export const StyleBase: StyleBase = {
  enabled: true,
  color: 'White',
  opacity: 1,
  colors: [],
  indexedColor: IndexedStyle,
  indexedOpacity: IndexedStyle,
};

export type Style<TGroups extends string = any> = StyleBase<TGroups> & {
  stroke?: StrokeStyle<TGroups>;
  text?: TextStyle<TGroups>;
};

export type StrokeStyle<TGroups extends string = string> =
  StyleBase<TGroups> & {
    weight?: number;
    cap?: STROKE_CAP;
  };

export const StrokeStyle: StrokeStyle = {
  ...StyleBase,
  enabled: false,
  weight: 1,
  cap: 'round',
};

export type TextStyle<TGroups extends string = string> = StyleBase<TGroups> & {
  font?: string;
  size?: number;
  weight?: THE_STYLE;
  halign?: HORIZ_ALIGN;
  valign?: VERT_ALIGN;
};

export const TextStyle: TextStyle = {
  ...StyleBase,
  enabled: false,
  font: 'Arial',
  size: 12,
  weight: 'normal',
  halign: 'left',
  valign: 'top',
};

export const Style: Style = {
  ...StyleBase,
  stroke: StrokeStyle,
  text: TextStyle,
};
