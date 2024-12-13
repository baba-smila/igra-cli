import { Vector } from '@sacredjs/common/class';
import { Angle } from '@sacredjs/common/class/Angle';
import { applyStyle, applyTextStyle, Style } from '@sacredjs/frontend/style';
import { Sacred } from './Sacred';
import { SacredPetalOptions } from './Sacred.types';
import { drawShape } from '@sacredjs/frontend/shape';
import { DrawingContext } from '@sacredjs/frontend/dContext';
import { solveEquations } from '@sacredjs/frontend/equations';
import { drawByEquations } from '@sacredjs/frontend/equations/drawEquations';

export class SacredPetal<
  TSacred extends Sacred<TSacred, TSacredPetal> = any,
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

  drawChild(dContext: DrawingContext) {
    const { d2 } = dContext;
    const { style, shape, radius } = this.options;

    const styleResult = applyStyle(dContext, style, {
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
    drawByEquations(dContext, eq, {
      color: styleResult.color,
      offsetAngle: this.angle,
    });

    // Draw shape
    drawShape(dContext, shape, eq.radius?.first ?? radius);

    // Display text label
    if (style.text?.enable) {
      if (applyTextStyle(dContext, style.text)) {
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
      audio: this.parent.audioAnalyser.regions,
      circle: this.circle,
      node: this.node,
      index: this.index,
    };
  }

  getOffset() {
    const { radius } = this.options;
    const eq = solveEquations(
      this.parent.equations.petal,
      this.getEquationParams(radius),
    );

    return eq.base.offset.first + eq.offset.first;
  }

  drawMother(dContext: DrawingContext) {
    const { p } = dContext;
    const { style, radius, shape } = this.parent.options.motherPetalOptions;
    const { opacity } = style;

    const calculations = solveEquations(this.parent.equations.motherPetal, {
      opacity,
      radius,
      audio: this.parent.audioAnalyser.regions,
      ...this,
    });

    const { color } = applyStyle(dContext, style, {
      position: this.index,
      length: this.parent.motherPetals.length,
    });

    color.setOpacity(opacity).fill(p);

    drawShape(dContext, shape, calculations.radius.first ?? radius);
  }
}
