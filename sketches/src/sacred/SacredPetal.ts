import { applyStyle, applyTextStyle, Style } from '@igrajs/core/art/style';
import { Sacred, SacredPetalSet } from './Sacred';
import { SacredPetalOptions } from './Sacred.types.js';
import { drawShape } from '@igrajs/core/art/shape';
import { solveEquations, drawByEquations } from '@igrajs/core/math/equations';
import { Angle, Vector } from '@igrajs/core/math/index.js';
import { RenderContext } from '@igrajs/core/types/class/RenderContext.js';

export class SacredPetal<
  TSacred extends Sacred<TSacred, TSacredPetal> = any,
  TSacredPetal extends SacredPetal = any,
> {
  constructor(
    parent: TSacred,
    set: SacredPetalSet<TSacredPetal>,
    index: number,
    circle: number,
    node: number,
    position: Vector,
    isMother = false,
  ) {
    this.parent = parent;
    this.set = set;
    this.options = set.options;
    this.index = index;
    this.circle = circle;
    this.node = node;
    this.isMain = index == 0;
    this.position = position;
    this.angle = position.angleWithOrigin();
    this.isMother = isMother;
  }

  parent: TSacred;
  set: SacredPetalSet<TSacredPetal>;
  options: SacredPetalOptions;
  volume: number = 0;
  index: number;
  circle: number;
  node: number;
  isMain: boolean;
  isMother: boolean;
  position: Vector;
  angle: Angle;
  neighbours: TSacredPetal[];
  style: Style;

  drawChild(context: RenderContext) {
    const { d2 } = context;
    const { style, shape, radius } = this.options;

    const styleResult = applyStyle(context, style, {
      groups: {
        node: [this.node, this.options.nodes],
        circle: [this.circle, this.options.circles],
      },
      zeroBased: false,
    });

    if (!styleResult) return;

    const eq = solveEquations(
      this.parent.equations.petal,
      this.getEquationParams(styleResult.color.opacity),
    );

    if (!eq.opacity?.first) return;

    d2.save();

    // Translation
    // Move to base position
    d2.translate(this.position.x, this.position.y);

    // Rotation
    // Rotate according to base angle
    d2.rotate(this.angle.radians);

    // Transform by draw equations
    drawByEquations(context, eq, {
      color: styleResult.color,
      offsetAngle: this.angle,
    });

    // Draw shape
    drawShape(context, shape, eq.radius?.first ?? radius);

    // Display text label
    if (style.text?.enable) {
      if (applyTextStyle(context, style.text)) {
        d2.textAlign = 'center';
        d2.textBaseline = 'middle';
        const index = this.index.toString();
        d2.fillText(index, d2.measureText(index).width / 2, 0);
      }
    }

    d2.restore();
  }

  private getEquationParams(opacity?: number): object {
    const { radius } = this.options;

    return {
      opacity,
      radius,
      diameter: radius * 2,
      audio: this.parent.audioAnalyser.metrics,
      circle: this.circle,
      node: this.node,
      index: this.index,
      angle: this.angle.degrees,
      volume: this.set.audioMap?.volume(this.index),
    };
  }

  getOffset() {
    const { radius } = this.options;
    const eq = solveEquations(
      this.parent.equations.petal,
      this.getEquationParams(radius),
    );

    return eq.start.offset.first + eq.offset.first;
  }
}
