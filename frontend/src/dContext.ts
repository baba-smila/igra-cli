import p5 from 'p5';

export type DrawingContext = {
  p: p5;
  d2?: CanvasRenderingContext2D;
  gl?: WebGLRenderingContext;
};
