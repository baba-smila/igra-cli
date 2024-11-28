import { SacredLineOptions, SacredPetalOptions } from './types';
import { alternateArrays, zipArrays } from '@sacredjs/common/extensions/array';
import { applyStrokeStyle } from '@sacredjs/frontend/style';
import '@sacredjs/common/extensions';
import { SacredBase } from './SacredBase';
import { SacredPetal } from './SacredPetal';
import { Vector } from '@sacredjs/common/class';
import { DrawingContext } from '@sacredjs/frontend/context';

export class SacredLines {
  constructor(parent: SacredBase) {
    this.parent = parent;
  }

  parent: SacredBase;

  draw(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    const { p } = context;
    const { style, strategy, neighbours, externalCircles, enabled, zero } =
      lineOptions;

    if (!enabled) return;

    p.noFill();
    applyStrokeStyle(p, style);

    if (zero) this.drawZero(context, petals, lineOptions, petalOptions);

    switch (strategy) {
      case 'all':
        if (!zero) this.drawZero(context, petals, lineOptions, petalOptions);
        if (neighbours)
          this.drawNeighbours(context, petals, lineOptions, petalOptions);
        else throw new Error('Not implemented');
        break;
      case 'node':
      case 'circle':
        if (neighbours) {
          this.drawNeighbourGroups(
            context,
            petals,
            lineOptions,
            petalOptions,
            strategy,
          );
        } else {
          this.drawGroups(context, petals, lineOptions, petalOptions, strategy);
        }
        break;
    }

    if (externalCircles) {
      for (let circle = 0; circle < externalCircles.amount; circle++) {
        applyStrokeStyle(p, externalCircles.style, {
          position: circle,
          length: externalCircles.amount,
        });
        this.drawGroup(
          context,
          petals,
          lineOptions,
          petalOptions,
          'circle',
          petalOptions.circles,
          circle * (externalCircles.offset ?? 20),
        );
      }
    }
  }

  private drawZero(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
  ) {
    const petal = petals[0];

    this.drawNeighbours(
      context,
      [petal],
      lineOptions,
      petalOptions,
      lineOptions.alternate,
    );
  }

  private drawNeighbours(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    alternate: boolean | 'invert' = false,
  ) {
    applyStrokeStyle(context.p, lineOptions.style);

    petals.forEach((petal) => {
      petal.neighbours.forEach((neighbour, index) => {
        if (alternate && (index + (alternate == 'invert' ? 0 : 1)) % 2 == 0)
          return;
        this.drawLines(
          context,
          [petal, neighbour],
          lineOptions,
          petalOptions,
          false,
        );
      });
    });
  }

  private drawGroups(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
  ) {
    const { alternate, neighbours } = lineOptions;
    for (
      let index = alternate == 'invert' ? 2 : 1;
      index <=
      petalOptions[`${group}s`] - (group == 'circle' && !neighbours ? 1 : 0);
      index += alternate ? 2 : 1
    ) {
      this.drawGroup(context, petals, lineOptions, petalOptions, group, index);
    }
  }

  private drawGroup(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
    id: number,
    additionalOffset = 0,
  ) {
    petals = petals.filter((petal) => petal[group] === id);
    applyStrokeStyle(context.p, lineOptions.style, {
      position: id - 1,
      length: petalOptions[`${group}s`] - 1,
    }); // Not zero based
    this.drawLines(
      context,
      petals,
      lineOptions,
      petalOptions,
      group == 'circle',
      additionalOffset,
    );
  }

  private drawNeighbourGroups(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
  ) {
    const { alternate } = lineOptions;
    for (
      let id = alternate == 'invert' ? 2 : 1;
      id <= petalOptions[`${group}s`];
      id += alternate ? 2 : 1
    ) {
      this.drawNeighbourGroup(
        context,
        petals,
        lineOptions,
        petalOptions,
        group,
        id,
      );
    }
  }
  private drawNeighbourGroup(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    group: 'circle' | 'node',
    id: number,
  ) {
    const { bothWays, style, neighbours, forceCloseNeighbours } = lineOptions;

    if (typeof neighbours == 'boolean') {
      if (!neighbours) return;
    } else {
      const groupPetals = petals.filter((petal) => petal[group] === id);
      const groups = petalOptions[`${group}s`];
      if (!forceCloseNeighbours && group == 'circle' && id == groups) return;
      const neighbourId = (id % petalOptions[`${group}s`]) + 1;
      let neighbourPetals = petals.filter(
        (petal) => petal[group] === neighbourId,
      );

      if (neighbourPetals.length == 0) return;

      applyStrokeStyle(context.p, style, {
        position: id,
        length: groups,
        zeroBased: false,
      }); // Not zero based

      const neighboursPerPetal = neighbourPetals.length / groupPetals.length;
      if (!neighboursPerPetal.isRound())
        throw new Error('Cannot use this line strategy');
      neighbourPetals = neighbourPetals.filter(
        (_, index) => index % neighboursPerPetal == 0,
      );

      const arrFunc = neighbours.includes('alternate')
        ? alternateArrays
        : zipArrays;

      const first = neighbours.includes('invert')
        ? neighbourPetals
        : groupPetals;
      const second = neighbours.includes('invert')
        ? groupPetals
        : neighbourPetals;

      this.drawLines(
        context,
        arrFunc(first, second),
        lineOptions,
        petalOptions,
        group == 'circle',
      );
      if (bothWays)
        this.drawLines(
          context,
          arrFunc(second, first),
          lineOptions,
          petalOptions,
          group == 'circle',
        );
    }
  }

  private drawLines(
    context: DrawingContext,
    petals: SacredPetal[],
    lineOptions: SacredLineOptions,
    petalOptions: SacredPetalOptions,
    circular: boolean,
    additionalOffset = 0,
  ) {
    const { p } = context;
    const { radius } = petalOptions;
    const { vertex } = lineOptions;
    const vertexFunc = vertex === 'curved' ? 'curveVertex' : 'vertex';
    const baseOffset = lineOptions.baseOffset.calculate({
      radius,
      diameter: radius * 2,
    }).number;
    const drawn: { [key: number]: { [key: number]: boolean } } = {};
    let lastPetal: SacredPetal;

    p.beginShape();
    for (let index = 0; index < petals.length; index++) {
      const petal = petals[index];

      drawn[petal.index] = drawn[petal.index] ?? {};
      if (lastPetal) {
        drawn[lastPetal.index] = drawn[lastPetal.index] ?? {};
        if (
          drawn[lastPetal.index][petal.index] ||
          drawn[petal.index][lastPetal.index]
        )
          return;

        drawn[petal.index][lastPetal.index] = true;
        drawn[lastPetal.index][petal.index] = true;
      }

      this.drawLine(context, petal, vertexFunc, baseOffset, additionalOffset);

      lastPetal = petal;
    }

    if (circular) {
      this.drawLine(
        context,
        petals[0],
        vertexFunc,
        baseOffset,
        additionalOffset,
      );

      if (vertex == 'curved') {
        this.drawLine(
          context,
          petals[1],
          'curveVertex',
          baseOffset,
          additionalOffset,
        );
        this.drawLine(
          context,
          petals[2],
          'curveVertex',
          baseOffset,
          additionalOffset,
        );
      }
    }

    p.endShape();
  }

  private drawLine(
    context: DrawingContext,
    petal: SacredPetal,
    vertexFunc: string,
    baseOffset: number,
    additionalOffset: number,
  ) {
    const { p } = context;
    const petalOffset = petal.getOffset();
    baseOffset = petal.isMain ? 0 : baseOffset;

    p[vertexFunc](
      petal.position.add(
        petal.angle.offset(baseOffset + petalOffset + additionalOffset),
      ),
    );
  }
}
