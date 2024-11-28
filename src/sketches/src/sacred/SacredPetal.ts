import { Vector } from '@sacredjs/common/class';
import { Angle } from '@sacredjs/common/class/Angle';
import { applyStyle, applyTextStyle, Style } from '@sacredjs/frontend/style';
import { SacredBase } from './SacredBase';
import { SacredPetalOptions } from './types';
import { drawShape } from '@sacredjs/frontend/shape';
import { DrawingContext } from '@sacredjs/frontend/context';
import { solveEquations } from '@sacredjs/frontend/equations';
import { drawByEquations } from '@sacredjs/frontend/equations/drawEquations';

export class SacredPetal<
  TSacred extends SacredBase<TSacred, TSacredPetal> = any,
  TSacredPetal extends SacredPetal = any,
> {
  constructor(
    parent: TSacred,
    options: SacredPetalOptions,
    index: number,
    circle: number,
    node: number,
    position: Vector,
    isMother = false,
  ) {
    this.parent = parent;
    this.options = options;
    this.index = index;
    this.circle = circle;
    this.node = node;
    this.isMain = index == 0;
    this.position = position;
    this.angle = new Vector().angleWith(position);
    this.isMother = isMother;
  }

  parent: TSacred;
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

  drawChild(context: DrawingContext) {
    const { p, d2 } = context;
    const { style, shape, radius } = this.options;

    const styleResult = applyStyle(p, style, {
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

    if (!eq.opacity?.number) return;

    p.push();

    // Translation
    // Move to base position
    p.translate(this.position.x, this.position.y);

    // Rotation
    // Rotate according to base angle
    p.rotate(this.angle.degrees);

    // Transform by draw equations
    drawByEquations(context, eq, {
      color: styleResult.color,
      offsetAngle: this.angle,
    });

    // Draw shape
    drawShape(context, shape, eq.radius?.number ?? radius);

    // Display text label
    if (style.text) {
      if (applyTextStyle(p, style.text)) {
        p.textAlign(p.CENTER, p.CENTER);
        p.text(this.index, -25, 0, 50);
      }
    }

    p.pop();
  }

  private getEquationParams(opacity?: number): object {
    const { radius } = this.options;

    return {
      opacity,
      radius,
      diameter: radius * 2,
      audio: this.parent.audioAnalyser.regions,
      ...this,
    };
  }

  getOffset() {
    const { radius } = this.options;
    const eq = solveEquations(
      this.parent.equations.petal,
      this.getEquationParams(radius),
    );

    return eq.base.offset.number + eq.offset.number;
  }

  drawMother(context: DrawingContext) {
    const { p } = context;
    const { style, radius, shape } = this.parent.options.motherPetalOptions;
    const { opacity } = style;

    const calculations = solveEquations(this.parent.equations.motherPetal, {
      opacity,
      radius,
      audio: this.parent.audioAnalyser.regions,
      ...this,
    });

    const { color } = applyStyle(context.p, style, {
      position: this.index,
      length: this.parent.motherPetals.length,
    });

    color.setOpacity(opacity).fill(p);

    drawShape(context, shape, calculations.radius.number ?? radius);
  }
}
