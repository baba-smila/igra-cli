export type Composition = {
  timing: 'before' | 'after';
  operation?: GlobalCompositeOperation;
};

export type CompositeOperation =
  | 'color'
  | 'color-burn'
  | 'color-dodge'
  | 'copy'
  | 'darken'
  | 'destination-atop'
  | 'destination-in'
  | 'destination-out'
  | 'destination-over'
  | 'difference'
  | 'exclusion'
  | 'hard-light'
  | 'hue'
  | 'lighten'
  | 'lighter'
  | 'luminosity'
  | 'multiply'
  | 'overlay'
  | 'saturation'
  | 'screen'
  | 'soft-light'
  | 'source-atop'
  | 'source-in'
  | 'source-out'
  | 'source-over'
  | 'xor';

export const CompositeOperation: CompositeOperation[] = [
  'color',
  'color-burn',
  'color-dodge',
  'copy',
  'darken',
  'destination-atop',
  'destination-in',
  'destination-out',
  'destination-over',
  'difference',
  'exclusion',
  'hard-light',
  'hue',
  'lighten',
  'lighter',
  'luminosity',
  'multiply',
  'overlay',
  'saturation',
  'screen',
  'soft-light',
  'source-atop',
  'source-in',
  'source-out',
  'source-over',
  'xor',
];

export function compose(
  context: CanvasRenderingContext2D,
  composition: Composition,
  timing: 'before' | 'after',
) {
  if (composition.timing == timing && composition.operation)
    context.globalCompositeOperation = composition.operation;
}
