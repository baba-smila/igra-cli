import { Vector } from '@igrajs/base/class/index.js';

const directions = {
  x: [1, 0, 1, 1, -1, 0, -1, 1, 0, 0, 0, 0, -1, 0, -1, NaN],
  y: [0, -1, 0, 0, 0, -1, 0, 0, 1, -1, 1, 1, 0, -1, 0, NaN],
};

export class MarchingAntsAlgorithm {
  constructor(data: ImageData) {
    this.imageData = data;
  }

  imageData: ImageData;

  noneTransparent(x: number, y: number): boolean {
    let a = this.imageData.data[(y * this.imageData.width + x) * 4 + 3];
    return a > 20;
  }

  getVectors(start: Vector): Vector[] {
    let s = start || this.calculateStart(); // starting vector
    let vectors: Vector[] = []; // contour polygon
    let x = s.x; // current x position
    let y = s.y; // current y position
    let ndx = 0; // next x direction
    let ndy = 0; // next y direction
    let pdx = NaN; // previous x direction
    let pdy = NaN; // previous y direction

    do {
      // determine marching squares index
      let i = 0;
      if (this.noneTransparent(x - 1, y - 1)) i += 1;
      if (this.noneTransparent(x, y - 1)) i += 2;
      if (this.noneTransparent(x - 1, y)) i += 4;
      if (this.noneTransparent(x, y)) i += 8;

      // determine next direction
      if (i === 6) {
        ndx = pdy === -1 ? -1 : 1;
        ndy = 0;
      } else if (i === 9) {
        ndx = 0;
        ndy = pdx === 1 ? -1 : 1;
      } else {
        ndx = directions.x[i];
        ndy = directions.y[i];
      }

      // update contour polygon
      if (ndx != pdx && ndy != pdy) {
        vectors.push(new Vector(x, y));
        pdx = ndx;
        pdy = ndy;
      }

      x += ndx;
      y += ndy;
    } while (s.x != x || s.y != y);

    return vectors;
  }

  private calculateStart() {
    let x = 0,
      y = 0;

    // search for a starting vector; begin at origin
    // and proceed along outward-expanding diagonals
    while (true) {
      if (this.noneTransparent(x, y)) {
        return new Vector(x, y);
      }
      if (x === 0) {
        x = y + 1;
        y = 0;
      } else {
        x = x - 1;
        y = y + 1;
      }
    }
  }
}
