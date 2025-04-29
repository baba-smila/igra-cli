import { RenderContext } from '@igrajs/core/types/class/RenderContext';

export function wavyCircle(
  { p5: p }: RenderContext,
  width: number,
  height: number,
) {
  const points_list = [];
  const floats = [];

  for (let i = 0; i < 100; i++) {
    floats.push([p.random(width), p.random(height), p.random(0, 100)]);
  }
  for (let i = 0; i < 500; i++) {
    points_list.push(p.random(-p.PI, p.PI));
  }

  return () => {
    for (let i = 0; i < points_list.length; i++) {
      let n = 1;
      let a = points_list[i];
      let d_r = p.noise(
        p.millis() / 1000 + -p.cos(a * 5 * p.noise(p.millis() / 10000)),
      );
      // let d_r = audioAnalyser.lowMiddle;

      if (i < floats.length) {
        floats[i][0] +=
          p.noise(100 + p.millis() / 1300) * p.sin(floats[i][2] / 200);
        floats[i][1] +=
          p.noise(200 - p.millis() / 1200) * p.cos(floats[i][2] / 2000);
        p.circle(floats[i][0], floats[i][1], 2 + p.noise(floats[i][2] / 100));
        if (i == p.round(p.random(0, 300))) {
          floats[i] = [p.random(width), p.random(height), p.round(100)];
        } else {
          floats[i][2] += p.millis() / 1000;
        }
      }

      let x =
        width / 2 +
        ((p.sin(a) * p.min(width, height)) / 2) * 0.7 +
        p.sin(a) * 100 * d_r;
      let y =
        height / 2 +
        ((p.cos(a) * p.min(width, height)) / 2) * 0.7 +
        p.cos(a) * 100 * d_r;
      p.strokeWeight(a * 2);
      p.stroke(p.sin(d_r * 2) * 250, 0, p.cos(d_r * 2) * 250);
      p.circle(x, y, 1);
    }
  };
}
